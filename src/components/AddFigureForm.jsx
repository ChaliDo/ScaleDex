import CatalogImagePicker from "../components/CatalogImagePicker";
import { useImagePreview } from "../hooks/useImagePreview";
import { imageUploadError } from "../services/catalogImageService";
import {
  useState,
} from "react";

import {
  useLanguage,
} from "../context/LanguageContext";

import useSets from "../hooks/useSets";

import {
  createFigure,
} from "../services/figureService";

const initialForm = {
  setNumber: "",
  figureNumber: "",
  englishName: "",
  japaneseProductName: "",
  imageFileName: "",
};

function AddFigureForm() {
  const {
    language,
  } = useLanguage();

  const {
    sets,
    setsLoading,
    setsError,
    reloadSets,
  } = useSets();

  const [
    form,
    setForm,
  ] = useState(
    initialForm
  );

  const [
    saving,
    setSaving,
  ] = useState(false);

  const [
    message,
    setMessage,
  ] = useState("");

  const [
    error,
    setError,
  ] = useState("");

  const isTurkish =
    language === "tr";

  const imagePreviewPath = useImagePreview(form.imageFile, "figures", form.imageFileName, form.imagePath);

  function handleChange(event) {
    const {
      name,
      value,
    } = event.target;

    setForm(
      (currentForm) => ({
        ...currentForm,
        ...(name === "imageFileName" ? { imageFile: null, imagePath: "" } : {}),
        [name]:
          value,
      })
    );
  }

  async function handleSubmit(
    event
  ) {
    event.preventDefault();

    if (saving) {
      return;
    }

    setSaving(true);
    setMessage("");
    setError("");

    try {
      const figureId =
        await createFigure(
          form
        );

      setMessage(
        isTurkish
          ? `${figureId} figürü başarıyla eklendi.`
          : `Figure ${figureId} was added successfully.`
      );

      setForm(
        (currentForm) => ({
          ...initialForm,

          setNumber:
            currentForm.setNumber,
        })
      );

      await reloadSets();
    } catch (saveError) {
      console.error(
        "Figure could not be created:",
        saveError
      );

      setError(
        getFigureErrorMessage(
          saveError,
          isTurkish
        )
      );
    } finally {
      setSaving(false);
    }
  }

  function clearForm() {
    setForm(
      initialForm
    );

    setMessage("");
    setError("");
  }

  return (
    <section className="add-set-panel">
      <div className="add-set-heading">
        <div>
          <p className="section-eyebrow">
            {isTurkish
              ? "SET İÇERİĞİ"
              : "SET CONTENT"}
          </p>

          <h2>
            {isTurkish
              ? "Yeni Figür Ekle"
              : "Add New Figure"}
          </h2>

          <p>
            {isTurkish
              ? "Bir set seç, figür bilgilerini ve görsel dosyasını kataloğa bağla."
              : "Select a set and connect the figure information and image file to the catalogue."}
          </p>
        </div>

        <span className="add-set-icon">
          <img
            src="/images/admin/icon_set_content.png"
            alt=""
            className="add-set-icon-image"
          />
        </span>
      </div>

      <form
        className="add-set-form"
        onSubmit={
          handleSubmit
        }
      >
        <div className="add-set-field-grid">
          <label className="admin-form-field admin-form-field-wide">
            <span>
              Set
            </span>

            <select
              name="setNumber"
              value={
                form.setNumber
              }
              onChange={
                handleChange
              }
              disabled={
                setsLoading
              }
            >
              <option value="">
                {setsLoading
                  ? isTurkish
                    ? "Setler yükleniyor..."
                    : "Loading sets..."
                  : isTurkish
                    ? "Set seç"
                    : "Select set"}
              </option>

              {sets.map(
                (set) => (
                  <option
                    key={
                      set.id
                    }
                    value={
                      set.setNumber ||
                      set.id
                    }
                  >
                    {set.setNumber ||
                      set.id}
                    {" · "}
                    {set.englishName}
                  </option>
                )
              )}
            </select>
          </label>

          <label className="admin-form-field">
            <span>
              {isTurkish
                ? "Figür Sırası"
                : "Figure Number"}
            </span>

            <input
              type="text"
              name="figureNumber"
              value={
                form.figureNumber
              }
              onChange={
                handleChange
              }
              placeholder="01"
              inputMode="numeric"
              maxLength={3}
            />

            <small>
              {isTurkish
                ? "İlk figür için 01, ikinci figür için 02 yaz."
                : "Use 01 for the first figure and 02 for the second."}
            </small>
          </label>

          <label className="admin-form-field">
            <span>
              {isTurkish
                ? "İngilizce İsim"
                : "English Name"}
            </span>

            <input
              type="text"
              name="englishName"
              value={
                form.englishName
              }
              onChange={
                handleChange
              }
              placeholder="Bulbasaur"
            />
          </label>

          <label className="admin-form-field admin-form-field-wide">
            <span>
              {isTurkish
                ? "Kutuda Yazan Resmi Ürün İsmi"
                : "Official Product Name on Box"}
            </span>

            <input
              type="text"
              name="japaneseProductName"
              value={
                form
                  .japaneseProductName
              }
              onChange={
                handleChange
              }
              placeholder={
                isTurkish
                  ? "Kutuda yazdığı şekliyle gir"
                  : "Enter exactly as written on the box"
              }
            />

            <small>
              {isTurkish
                ? "Japonca, İngilizce veya Latin harfli Japonca olabilir. Kutuda nasıl yazıyorsa öyle gir."
                : "It may be Japanese, English, or romanized Japanese. Enter it exactly as shown on the box."}
            </small>
          </label>

          <label className="admin-form-field admin-form-field-wide">
            <span>
              {isTurkish
                ? "Figür Görseli Dosya Adı"
                : "Figure Image File Name"}
            </span>

            <input
              type="text"
              name="imageFileName"
              disabled={saving}
              value={
                form.imageFileName
              }
              onChange={
                handleChange
              }
              placeholder="001-01 Bulbasaur.png"
            />

            <small>
              {isTurkish
                ? "Eski görselin dosya adını gir veya yeni görsel seç."
                : "Enter a legacy image filename or choose a new image."}
            </small>
          </label>
          <CatalogImagePicker
            file={form.imageFile}
            disabled={saving}
            isTurkish={isTurkish}
            onSelect={(file) => setForm(current => ({ ...current, imageFile: file, imageFileName: file.name, imagePath: "" }))}
          />
        </div>

        {setsError && (
          <p className="admin-form-error">
            {setsError}
          </p>
        )}

        {imagePreviewPath && (
          <div className="add-set-image-preview">
            <div>
              <span>
                {isTurkish
                  ? "Görsel Önizleme"
                  : "Image Preview"}
              </span>

              <strong>
                {form.imageFileName}
              </strong>

              <small>
                {form.imageFile ? (isTurkish ? "Kaydet ile yüklenir" : "Uploads on save") : imagePreviewPath}
              </small>
            </div>

            <img
              src={
                imagePreviewPath
              }
              alt={
                form.englishName ||
                "Figure preview"
              }
              onError={(
                event
              ) => {
                event.currentTarget.style.display =
                  "none";
              }}
              onLoad={(
                event
              ) => {
                event.currentTarget.style.display =
                  "block";
              }}
            />
          </div>
        )}

        <div className="add-set-actions">
          <button
            type="submit"
            className="admin-primary-button"
            disabled={
              saving ||
              setsLoading
            }
          >
            {saving
              ? isTurkish
                ? "Figür Kaydediliyor..."
                : "Saving Figure..."
              : isTurkish
                ? "Figürü Kaydet"
                : "Save Figure"}
          </button>

          <button
            type="button"
            className="admin-secondary-button"
            onClick={
              clearForm
            }
            disabled={saving}
          >
            {isTurkish
              ? "Formu Temizle"
              : "Clear Form"}
          </button>
        </div>

        {message && (
          <p className="admin-form-success">
            {message}
          </p>
        )}

        {error && (
          <p className="admin-form-error">
            {error}
          </p>
        )}
      </form>
    </section>
  );
}

function getFigureErrorMessage(
  error,
  isTurkish
) {
  const uploadError = imageUploadError(error, isTurkish);
  if (uploadError) return uploadError;
  const code =
    error?.code ||
    error?.message ||
    "";

  const messages = {
    SET_REQUIRED: {
      tr: "Bir set seç.",
      en: "Select a set.",
    },

    FIGURE_NUMBER_REQUIRED: {
      tr:
        "Figür sırasını gir.",
      en:
        "Enter the figure number.",
    },

    ENGLISH_NAME_REQUIRED: {
      tr:
        "İngilizce figür adını gir.",
      en:
        "Enter the English figure name.",
    },

    JAPANESE_NAME_REQUIRED: {
      tr:
        "Kutuda yazan resmi ürün ismini gir.",
      en:
        "Enter the official product name shown on the box.",
    },

    IMAGE_FILE_NAME_REQUIRED: {
      tr:
        "Figür görselinin dosya adını gir.",
      en:
        "Enter the figure image file name.",
    },

    FIGURE_ALREADY_EXISTS: {
      tr:
        "Bu figür numarası seçilen sette zaten bulunuyor.",
      en:
        "This figure number already exists in the selected set.",
    },

    SET_NOT_FOUND: {
      tr:
        "Seçilen set Firestore’da bulunamadı.",
      en:
        "The selected set could not be found in Firestore.",
    },

    REGION_NOT_FOUND: {
      tr:
        "Setin bağlı olduğu bölge bulunamadı.",
      en:
        "The region connected to this set could not be found.",
    },
  };

  const message =
    messages[code];

  if (message) {
    return isTurkish
      ? message.tr
      : message.en;
  }

  return (
    error?.message ||
    (
      isTurkish
        ? "Figür kaydedilemedi."
        : "The figure could not be saved."
    )
  );
}

export default AddFigureForm;
