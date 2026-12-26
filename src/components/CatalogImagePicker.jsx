import { useImagePreview } from "../hooks/useImagePreview";
import { useState } from "react";
import { uploadConfigured } from "../services/catalogImageService";
import { validImage } from "../services/catalogImagePolicy.mjs";


export default function CatalogImagePicker({ file, onSelect, disabled, isTurkish, existingPath, showPreview = false }) {
  const [error, setError] = useState("");
  const preview = useImagePreview(file, "packages", "", existingPath);
  return (
    <div className="admin-form-field admin-form-field-wide">
      <label className="admin-form-field">
        <span>{isTurkish ? "Galeriden görsel seç" : "Choose image from gallery"}</span>
        <input type="file" accept="image/jpeg,image/png,image/webp" disabled={disabled || !uploadConfigured}
          onChange={event => {
            const selected = event.target.files?.[0];
            event.target.value = "";
            if (!selected) return;
            if (!validImage(selected)) { setError(isTurkish ? "JPG, PNG veya WebP seç (en fazla 2 MB)." : "Choose JPG, PNG or WebP (up to 2 MB)."); return; }
            setError("");
            onSelect(selected);
          }} />
      </label>
      <small>{!uploadConfigured ? (isTurkish ? "Yükleme henüz etkin değil. Eski görsel sistemi çalışır." : "Uploads are not configured. Legacy images still work.") : (file ? file.name : (isTurkish ? "JPG, PNG, WebP · En fazla 2 MB · Kaydet ile yüklenir." : "JPG, PNG, WebP · Up to 2 MB · Uploads on save."))}</small>
      {error && <small role="alert" className="admin-form-error">{error}</small>}
      {showPreview && preview && <img src={preview} alt={isTurkish ? "Görsel önizleme" : "Image preview"} style={{maxWidth: "100%", maxHeight: 140, objectFit: "contain"}} />}
    </div>
  );
}
