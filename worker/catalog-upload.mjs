import { IMAGE_TYPES, IMAGE_KINDS, MAX_IMAGE_BYTES } from "../src/services/catalogImagePolicy.mjs";

function json(status, body, origin) {
  return new Response(JSON.stringify(body), { status, headers: {
    "Content-Type": "application/json", "Cache-Control": "no-store",
    ...(origin ? {"Access-Control-Allow-Origin": origin, "Vary": "Origin"} : {}),
  }});
}
function claims(token) {
  try { return JSON.parse(atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))); } catch { return {}; }
}
async function isAdmin(request, env, fetcher) {
  const token = request.headers.get("Authorization")?.match(/^Bearer (\S+)$/)?.[1];
  if (!token || token.length > 8192) return false;
  // Untrusted claims are only a rejection filter. Google verifies the actual token below.
  const payload = claims(token);
  if (payload.aud !== env.FIREBASE_PROJECT_ID || payload.iss !== "https://securetoken.google.com/" + env.FIREBASE_PROJECT_ID || payload.sub !== env.ADMIN_UID || !(payload.exp > Date.now()/1000)) return false;
  const response = await fetcher("https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=" + encodeURIComponent(env.FIREBASE_API_KEY), {
    method: "POST", redirect: "error", headers: {"Content-Type":"application/json"}, body: JSON.stringify({idToken: token}),
  });
  if (!response.ok) return false;
  const { users } = await response.json();
  return users?.length === 1 && users[0].localId === env.ADMIN_UID && !users[0].disabled &&
    (!users[0].validSince || payload.auth_time >= Number(users[0].validSince));
}
async function readLimited(request) {
  if (!request.body) return null;
  const reader = request.body.getReader();
  const chunks = []; let size = 0;
  while (true) {
    const {done, value} = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > MAX_IMAGE_BYTES) { await reader.cancel(); return null; }
    chunks.push(value);
  }
  return new Blob(chunks, {type: request.headers.get("Content-Type")});
}
async function matchesImage(blob) {
  const x = new Uint8Array(await blob.slice(0, 12).arrayBuffer());
  const str = (a,b) => String.fromCharCode(...x.slice(a,b));
  if (blob.type === "image/jpeg") return x[0] === 255 && x[1] === 216 && x[2] === 255;
  if (blob.type === "image/png") return x[0] === 137 && str(1,4) === "PNG" && x[4] === 13 && x[5] === 10 && x[6] === 26 && x[7] === 10;
  return blob.type === "image/webp" && str(0,4) === "RIFF" && str(8,12) === "WEBP";
}
export async function handleUpload(request, env, fetcher = fetch) {
  const origin = request.headers.get("Origin");
  if (!origin || !env.ALLOWED_ORIGINS?.split(",").map(s=>s.trim()).includes(origin)) return json(403,{error:"origin"});
  const kind = new URL(request.url).pathname.slice(1);
  if (!IMAGE_KINDS.includes(kind)) return json(404,{error:"route"},origin);
  if (request.method === "OPTIONS") return new Response(null,{status:204,headers:{
    "Access-Control-Allow-Origin":origin,"Access-Control-Allow-Methods":"POST, OPTIONS","Access-Control-Allow-Headers":"Authorization, Content-Type","Vary":"Origin"
  }});
  if (request.method !== "POST") return json(405,{error:"method"},origin);
  if (!env.FIREBASE_API_KEY || !env.FIREBASE_PROJECT_ID || !env.ADMIN_UID || !env.IMAGEKIT_PRIVATE_KEY || !/^[a-z0-9_-]+$/i.test(env.IMAGEKIT_ID || "")) return json(503,{error:"not_configured"},origin);
  try {
    if (!await isAdmin(request,env,fetcher)) return json(403,{error:"admin_required"},origin);
    if (!IMAGE_TYPES.includes(request.headers.get("Content-Type"))) return json(415,{error:"image_type"},origin);
    if (Number(request.headers.get("Content-Length")) > MAX_IMAGE_BYTES) return json(413,{error:"size"},origin);
    const blob = await readLimited(request);
    if (!blob?.size || !await matchesImage(blob)) return json(400,{error:"invalid_image"},origin);
    const folder = "/scaledex/" + kind;
    const extension = {"image/jpeg":"jpg","image/png":"png","image/webp":"webp"}[blob.type];
    const fileName = crypto.randomUUID() + "." + extension;
    const filePath = folder + "/" + fileName;
    const form = new FormData();
    form.set("file",blob,fileName);
    form.set("fileName",fileName);
    form.set("folder",folder);
    form.set("useUniqueFileName","false");
    form.set("overwriteFile","false");
    form.set("isPrivateFile","false");
    const resp = await fetcher("https://upload.imagekit.io/api/v1/files/upload", {
      method:"POST", redirect:"error", headers:{Authorization:"Basic " + btoa(env.IMAGEKIT_PRIVATE_KEY + ":")},body:form,
    });
    if (!resp.ok) return json(502,{error:"provider_upload_failed"},origin);
    const result = await resp.json();
    const url = new URL(result.url);
    if (url.origin !== "https://ik.imagekit.io" || url.pathname !== "/" + env.IMAGEKIT_ID + filePath ||
        url.username || url.password || url.search || url.hash || result.filePath !== filePath ||
        result.fileType !== "image") return json(502,{error:"provider_response"},origin);
    return json(200,{url:url.href},origin);
  } catch { return json(502,{error:"upload_unavailable"},origin); }
}
export default {fetch(request, env) { return handleUpload(request, env); }};
