import { auth } from "../firebase/auth";
import { ADMIN_UID } from "../config/admin";
import { validImage, IMAGE_KINDS, catalogImagePath } from "./catalogImagePolicy.mjs";

const endpoint = import.meta.env.VITE_CATALOG_UPLOAD_URL;
const uploaded = new WeakMap();
export const uploadConfigured = Boolean(endpoint && endpoint.startsWith("https://"));
function fail(code) { return Object.assign(new Error(code), { code }); }

export async function uploadCatalogImage(kind, file) {
  if (!uploadConfigured) throw fail("IMAGE_UPLOAD_NOT_CONFIGURED");
  const user = auth.currentUser;
  if (!user || user.uid !== ADMIN_UID) throw fail("IMAGE_UPLOAD_FORBIDDEN");
  if (!IMAGE_KINDS.includes(kind) || !validImage(file)) throw fail("IMAGE_UPLOAD_INVALID");
  const cached = uploaded.get(file);
  if (cached?.kind === kind && cached.uid === user.uid) return cached.url;
  const token = await user.getIdToken();
  const response = await fetch(endpoint.replace(/\/$/, "") + "/" + kind, {
    method: "POST", headers: { Authorization: "Bearer " + token, "Content-Type": file.type },
    body: file, credentials: "omit", redirect: "error", signal: AbortSignal.timeout(60000),
  });
  if (!response.ok) throw fail(response.status === 403 || response.status === 401 ? "IMAGE_UPLOAD_FORBIDDEN" : "IMAGE_UPLOAD_FAILED");
  const { url } = await response.json();
  if (typeof url !== "string" || !url.startsWith("https://res.cloudinary.com/")) throw fail("IMAGE_UPLOAD_FAILED");
  uploaded.set(file, { kind, uid: user.uid, url });
  return url;
}

export async function resolveCatalogImage(kind, name, existingPath, file) {
  return file ? uploadCatalogImage(kind, file) : catalogImagePath(kind, name, existingPath);
}
export function imageUploadError(error, tr) {
  const messages = {
    IMAGE_UPLOAD_NOT_CONFIGURED: ["Görsel yükleme henüz etkin değil.", "Image uploads are not configured yet."],
    IMAGE_UPLOAD_FORBIDDEN: ["Görsel yükleme yetkisi yok. Yeniden giriş yap.", "Image upload denied. Sign in again."],
    IMAGE_UPLOAD_INVALID: ["JPG, PNG veya WebP seç (en fazla 2 MB).", "Choose JPG, PNG or WebP (up to 2 MB)."],
    IMAGE_UPLOAD_FAILED: ["Görsel yüklenemedi. Bağlantıyı ve ücretsiz kotayı kontrol et.", "Upload failed. Check your connection and free quota."],
  };
  return messages[error?.code]?.[tr ? 0 : 1];
}
