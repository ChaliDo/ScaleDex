export const MAX_IMAGE_BYTES = 2 * 1024 * 1024;
export const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const IMAGE_KINDS = ["boxes", "figures", "packages"];
export function validImage(file) {
  return !!file && IMAGE_TYPES.includes(file.type) && file.size > 0 && file.size <= MAX_IMAGE_BYTES;
}
export function catalogImagePath(kind, name, existingPath = "") {
  if (!IMAGE_KINDS.includes(kind)) throw new Error("Invalid image category");
  return existingPath || (String(name || "").trim() ? `/images/${kind}/${String(name).trim()}` : "");
}
export function packageImagePath(packageData, variant) {
  const num = String(packageData?.setNumber || "").replace(/\D/g, "");
  const pkg = String(packageData?.packageNumber || packageData?.id || "").replace(/\D/g, "");
  const id = String(variant?.id || "").trim().toUpperCase();
  const existing = variant ? variant.imagePath : packageData?.imagePath;
  if (existing) return existing;
  if (!num || !pkg) return "";
  return `/images/packages/${num.padStart(3,"0")}-${pkg.padStart(2,"0")}${id ? "-" + id : ""}.jpg`;
}
// Accept only newly uploaded public ScaleDex image URLs; existing paths are untouched.
export function validUploadedImageUrl(value, kind) {
  if (typeof value !== "string" || !IMAGE_KINDS.includes(kind)) return false;
  try {
    const url = new URL(value);
    const parts = url.pathname.split("/");
    return url.origin === "https://ik.imagekit.io" && !url.username && !url.password &&
      !url.search && !url.hash && parts.length === 5 && /^[a-z0-9_-]+$/i.test(parts[1]) &&
      parts[2] === "scaledex" && parts[3] === kind &&
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|png|webp)$/i.test(parts[4]);
  } catch { return false; }
}
