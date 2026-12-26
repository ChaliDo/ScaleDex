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
