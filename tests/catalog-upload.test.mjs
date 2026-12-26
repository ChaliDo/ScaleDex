import test from "node:test";
import assert from "node:assert/strict";
import { handleUpload } from "../worker/catalog-upload.mjs";
import { validImage, catalogImagePath, packageImagePath, MAX_IMAGE_BYTES } from "../src/services/catalogImagePolicy.mjs";

const origin = "https://test.example";
const env = { ALLOWED_ORIGINS:origin,FIREBASE_PROJECT_ID:"test",FIREBASE_API_KEY:"test-key",ADMIN_UID:"admin",CLOUDINARY_CLOUD_NAME:"test-cloud",CLOUDINARY_API_KEY:"test-key",CLOUDINARY_API_SECRET:"test-secret" };
function token(overrides={}) {
  return "header."+Buffer.from(JSON.stringify({aud:"test",iss:"https://securetoken.google.com/test",sub:"admin",exp:Date.now()/1000+600,auth_time:100,...overrides})).toString("base64url")+".signature";
}
const jpg = new Uint8Array([255,216,255,224,0,0,0,0,0,0,0,0]);
function req(kind="boxes", opts={}) {
  return new Request("https://worker.example/"+kind,{method:"POST",headers:{Origin:origin,Authorization:"Bearer "+token(),"Content-Type":"image/jpeg",...opts.headers},body:opts.body||jpg});
}
function mock({googleStatus=200, uid="admin", disabled=false, validSince="0", providerStatus=200}={}) {
  const calls=[];
  return {calls,fetch:async(url,options)=>{
    calls.push({url,options});
    if(url.includes("identitytoolkit")) return Response.json({users:[{localId:uid,disabled,validSince}]},{status:googleStatus});
    const id=options.body.get("public_id");
    return Response.json({secure_url:"https://res.cloudinary.com/test-cloud/image/upload/v1/"+id+".jpg",public_id:id},{status:providerStatus});
  }};
}

test("legacy paths, remote paths, variant paths and file constraints",()=>{
  assert.equal(catalogImagePath("boxes","old.webp"),"/images/boxes/old.webp");
  assert.equal(catalogImagePath("figures","old.png","https://res.cloudinary.com/old"),"https://res.cloudinary.com/old");
  const pkg={setNumber:"9",packageNumber:"4"};
  assert.equal(packageImagePath(pkg),"/images/packages/009-04.jpg");
  assert.equal(packageImagePath(pkg,{id:"b"}),"/images/packages/009-04-B.jpg");
  assert.equal(packageImagePath({...pkg,imagePath:"https://remote/fixed"},{id:"B"}),"/images/packages/009-04-B.jpg");
  assert.equal(packageImagePath(pkg,{id:"B",imagePath:"https://remote/variant"}),"https://remote/variant");
  assert.equal(validImage({type:"image/svg+xml",size:1}),false);
  assert.equal(validImage({type:"image/png",size:MAX_IMAGE_BYTES+1}),false);
  assert.equal(validImage({type:"image/webp",size:MAX_IMAGE_BYTES}),true);
});
test("all categories upload using server-only credentials and immutable unique IDs",async()=>{
  for(const kind of ["boxes","figures","packages"]){
    const m=mock();const response=await handleUpload(req(kind),env,m.fetch);
    assert.equal(response.status,200);const data=await response.json();
    assert.match(data.url,new RegExp("/scaledex/"+kind+"/"));
    assert.equal(m.calls.length,2);
    assert.equal(m.calls[1].options.body.get("overwrite"),"false");
    assert.match(m.calls[1].options.headers.Authorization,/^Basic /);
    assert.equal(JSON.stringify(data).includes("test-secret"),false);
  }
});
test("missing, wrong project, wrong admin or forged token cannot upload",async()=>{
  for(const headers of [{Authorization:""},{Authorization:"Bearer "+token({aud:"other"})},{Authorization:"Bearer "+token({sub:"other"})}]){
    const m=mock();assert.equal((await handleUpload(req("boxes",{headers}),env,m.fetch)).status,403);assert.equal(m.calls.length,0);
  }
  for(const params of [{googleStatus:400},{uid:"other"},{disabled:true},{validSince:"101"}]){
    const m=mock(params);assert.equal((await handleUpload(req(),env,m.fetch)).status,403);assert.equal(m.calls.length,1);
  }
});
test("invalid types, invalid magic bytes, oversized streaming payload rejected",async()=>{
  for(const opts of [{headers:{"Content-Type":"image/svg+xml"}},{body:new Uint8Array([1,2,3])},{body:new Uint8Array(MAX_IMAGE_BYTES+1)}]){
    const m=mock();assert.ok((await handleUpload(req("boxes",opts),env,m.fetch)).status>=400);assert.equal(m.calls.length,1);
  }
});
test("origin, method, route, preflight, provider failure and missing configuration",async()=>{
  const m=mock();
  assert.equal((await handleUpload(req("boxes",{headers:{Origin:"https://evil.example"}}),env,m.fetch)).status,403);
  assert.equal((await handleUpload(req("bad"),env,m.fetch)).status,404);
  const preflight=new Request("https://worker.example/boxes",{method:"OPTIONS",headers:{Origin:origin}});
  assert.equal((await handleUpload(preflight,env,m.fetch)).status,204);
  assert.equal(m.calls.length,0);
  assert.equal((await handleUpload(req(),{...env,CLOUDINARY_API_SECRET:""},m.fetch)).status,503);
  assert.equal((await handleUpload(req(),env,mock({providerStatus:429}).fetch)).status,502);
});
