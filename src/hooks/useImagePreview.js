import { useEffect, useState } from "react";
import { catalogImagePath } from "../services/catalogImagePolicy.mjs";

export function useImagePreview(file, kind, name, path) {
  const [preview, setPreview] = useState(null);
  useEffect(() => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    setPreview({ file, url });
    return () => URL.revokeObjectURL(url);
  }, [file]);
  return file ? (preview?.file === file ? preview.url : "") : catalogImagePath(kind, name, path);
}
