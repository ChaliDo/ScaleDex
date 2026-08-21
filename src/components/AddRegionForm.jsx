import {
  useState,
} from "react";

import {
  useLanguage,
} from "../context/LanguageContext";

import {
  createRegion,
} from "../services/regionService";

const initialForm = {
  id: "",
  name: "",
};

function AddRegionForm({
  onRegionCreated,
}) {
  const {
    language,
  } = useLanguage();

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

  function handleChange(
    event
  ) {
    const {
      name,
      value,
    } = event.target;

    setForm(
      (currentForm) => ({
        ...currentForm,
        [name]: value,
      })
    );

    setMessage("");
    setError("");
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
      const regionId =
        await createRegion({
          id:
            form.id,

          name:
            form.name,

          icon:
            "",
        });

      setMessage(
        isTurkish
          ? `${regionId} bölgesi başarıyla eklendi.`
          : `Region ${regionId} was added successfully.`
      );

      setForm(
        initialForm
      );

      if (
        typeof onRegionCreated ===
        "function"
      ) {
        await onRegionCreated(
          regionId
        );
      }
    } catch (saveError) {
      console.error(
        "Region could not be created:",
        saveError
      );

      setError(
        getRegionErrorMessage(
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
              ? "YENİ BÖLGE"
              : "NEW REGION"}
          </p>

          <h2>
            {isTurkish
              ? "Yeni Bölge Ekle"
              : "Add New Region"}
          </h2>

          <p>
            {isTurkish
              ? "Yeni bir Pokémon bölgesini kataloğa ekle."
              : "Add a new Pokémon region to the catalogue."}
          </p>
        </div>

        <span className="add-set-icon">
          <img
            src="/images/admin/icon_region.png"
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
          <label className="admin-form-field">
            <span>
              {isTurkish
                ? "Bölge Kimliği"
                : "Region ID"}
            </span>

            <input
              type="text"
              name="id"
              value={
                form.id
              }
              onChange={
                handleChange
              }
              placeholder="kanto"
            />

            <small>
              {isTurkish
                ? "Küçük harf kullan. Örnek: kanto, johto, hisui."
                : "Use lowercase. Example: kanto, johto, hisui."}
            </small>
          </label>

          <label className="admin-form-field">
            <span>
              {isTurkish
                ? "Bölge Adı"
                : "Region Name"}
            </span>

            <input
              type="text"
              name="name"
              value={
                form.name
              }
              onChange={
                handleChange
              }
              placeholder="Kanto"
            />

            <small>
              {isTurkish
                ? "Bölge logosunu public/images/regions klasörüne aynı kimlikle ekle. Örnek: kanto.png"
                : "Add the region logo to public/images/regions using the same ID. Example: kanto.png"}
            </small>
          </label>
        </div>

        <div className="add-set-actions">
          <button
            type="submit"
            className="admin-primary-button"
            disabled={
              saving
            }
          >
            {saving
              ? isTurkish
                ? "Bölge Kaydediliyor..."
                : "Saving Region..."
              : isTurkish
                ? "Bölgeyi Kaydet"
                : "Save Region"}
          </button>

          <button
            type="button"
            className="admin-secondary-button"
            onClick={
              clearForm
            }
            disabled={
              saving
            }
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

function getRegionErrorMessage(
  error,
  isTurkish
) {
  const code =
    error?.code ||
    error?.message ||
    "";

  const messages = {
    REGION_ID_REQUIRED: {
      tr:
        "Bölge kimliğini gir.",
      en:
        "Enter the region ID.",
    },

    REGION_NAME_REQUIRED: {
      tr:
        "Bölge adını gir.",
      en:
        "Enter the region name.",
    },

    REGION_ALREADY_EXISTS: {
      tr:
        "Bu bölge kimliği zaten kayıtlı.",
      en:
        "This region ID already exists.",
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
        ? "Bölge kaydedilemedi."
        : "The region could not be saved."
    )
  );
}

export default AddRegionForm;