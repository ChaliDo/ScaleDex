import CatalogImagePicker from "../components/CatalogImagePicker";
import { useImagePreview } from "../hooks/useImagePreview";
import { imageUploadError } from "../services/catalogImageService";
import {
  useState,
} from "react";

import {
  useLanguage,
} from "../context/LanguageContext";

import useRegions from "../hooks/useRegions";

import {
  createSet,
  PRODUCT_TYPES,
  RELEASE_STATUSES,
  SET_EDITIONS,
} from "../services/setService";

const initialForm = {
  setNumber: "",
  regionId: "",
  englishName: "",
  japaneseProductName: "",

  productType:
    PRODUCT_TYPES.SET,

  edition:
    SET_EDITIONS.STANDARD,

  releaseStatus:
    RELEASE_STATUSES.RELEASED,

  releaseDate: "",
  rereleaseDates: [],
  boxImageFileName: "",
};

function AddSetForm() {
  const {
    language,
  } = useLanguage();

  const {
    regions,
    regionsLoading,
    regionsError,
  } = useRegions();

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

  const imagePreviewPath = useImagePreview(form.imageFile, "boxes", form.boxImageFileName, form.boxImagePath);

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
        ...(name === "boxImageFileName" ? { imageFile: null, boxImagePath: "" } : {}),
        [name]: value,
      })
    );

    setMessage("");
    setError("");
  }

  function addRereleaseDate() {
    setForm(
      (currentForm) => ({
        ...currentForm,

        rereleaseDates: [
          ...currentForm
            .rereleaseDates,
          "",
        ],
      })
    );
  }

  function updateRereleaseDate(
    index,
    value
  ) {
    setForm(
      (currentForm) => ({
        ...currentForm,

        rereleaseDates:
          currentForm
            .rereleaseDates
            .map(
              (
                currentDate,
                currentIndex
              ) =>
                currentIndex ===
                index
                  ? value
                  : currentDate
            ),
      })
    );
  }

  function removeRereleaseDate(
    index
  ) {
    setForm(
      (currentForm) => ({
        ...currentForm,

        rereleaseDates:
          currentForm
            .rereleaseDates
            .filter(
              (
                _,
                currentIndex
              ) =>
                currentIndex !==
                index
            ),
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
      const createdSetNumber =
        await createSet({
          setNumber:
            form.setNumber,

          regionId:
            form.regionId,

          englishName:
            form.englishName,

          japaneseProductName:
            form
              .japaneseProductName,

          productType:
            form.productType,

          edition:
            form.edition,

          releaseStatus:
            form.releaseStatus,

          releaseDate:
            form.releaseDate,

          rereleaseDates:
            form.rereleaseDates,

          boxImageFileName:
            form.boxImageFileName,
        boxImagePath: form.boxImagePath,
        imageFile: form.imageFile,
        });

      setMessage(
        isTurkish
          ? `${createdSetNumber} numaralı ürün başarıyla eklendi.`
          : `Product ${createdSetNumber} was added successfully.`
      );

      setForm(
        initialForm
      );
    } catch (saveError) {
      console.error(
        "Set could not be created:",
        saveError
      );

      setError(
        getSetErrorMessage(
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
              ? "YENİ KATALOG KAYDI"
              : "NEW CATALOGUE ENTRY"}
          </p>

          <h2>
            {isTurkish
              ? "Yeni Ürün Ekle"
              : "Add New Product"}
          </h2>

          <p>
            {isTurkish
              ? "Set veya tekli figür yayınını, satış kategorisini ve yayın durumunu kataloğa ekle."
              : "Add a set or single-figure release, its edition and release status to the catalogue."}
          </p>
        </div>

        <span className="add-set-icon">
          <img
            src="/images/admin/icon_product.png"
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
                ? "Ürün Numarası"
                : "Product Number"}
            </span>

            <input
              type="text"
              name="setNumber"
              value={
                form.setNumber
              }
              onChange={
                handleChange
              }
              placeholder="001"
              inputMode="numeric"
              maxLength={6}
            />

            <small>
              {isTurkish
                ? "01 yazarsan 001 olarak kaydedilir."
                : "Entering 01 will save it as 001."}
            </small>
          </label>

          <label className="admin-form-field">
            <span>
              {isTurkish
                ? "Bölge"
                : "Region"}
            </span>

            <select
              name="regionId"
              value={
                form.regionId
              }
              onChange={
                handleChange
              }
              disabled={
                regionsLoading
              }
            >
              <option value="">
                {regionsLoading
                  ? isTurkish
                    ? "Bölgeler yükleniyor..."
                    : "Loading regions..."
                  : isTurkish
                    ? "Bölge seç"
                    : "Select region"}
              </option>

              {regions.map(
                (region) => (
                  <option
                    key={
                      region.id
                    }
                    value={
                      region.id
                    }
                  >
                    {region.name}
                  </option>
                )
              )}
            </select>
          </label>

          <label className="admin-form-field admin-form-field-wide">
            <span>
              {isTurkish
                ? "Ürün Türü"
                : "Product Type"}
            </span>

            <select
              name="productType"
              value={
                form.productType
              }
              onChange={
                handleChange
              }
            >
              <option
                value={
                  PRODUCT_TYPES.SET
                }
              >
                Set
              </option>

              <option
                value={
                  PRODUCT_TYPES.SINGLE
                }
              >
                {isTurkish
                  ? "Tekli Figür"
                  : "Single Figure"}
              </option>
            </select>

            <small>
              {isTurkish
                ? "Birden fazla figür içeren ürünlerde Set, tek başına satılan figürlerde Tekli Figür seç."
                : "Choose Set for products containing multiple figures, and Single Figure for individually released figures."}
            </small>
          </label>

          <label className="admin-form-field admin-form-field-wide">
            <span>
              {isTurkish
                ? "İngilizce Ürün Adı"
                : "English Product Name"}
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
              placeholder={
                form.productType ===
                PRODUCT_TYPES.SINGLE
                  ? "Pokemon Scale World Snorlax"
                  : "Pokemon Scale World Kanto Region Set 01"
              }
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
                ? "Satış Kategorisi"
                : "Edition"}
            </span>

            <select
              name="edition"
              value={
                form.edition
              }
              onChange={
                handleChange
              }
            >
              <option
                value={
                  SET_EDITIONS
                    .STANDARD
                }
              >
                Standard
              </option>

              <option
                value={
                  SET_EDITIONS
                    .PREMIUM_BANDAI
                }
              >
                Premium Bandai Limited Edition
              </option>

              <option
                value={
                  SET_EDITIONS
                    .PREMIUM_BANDAI_POKEMON_CENTER
                }
              >
                Premium Bandai & Pokémon Center Limited Edition
              </option>
            </select>
          </label>

          <label className="admin-form-field">
            <span>
              {isTurkish
                ? "Yayın Durumu"
                : "Release Status"}
            </span>

            <select
              name="releaseStatus"
              value={
                form.releaseStatus
              }
              onChange={
                handleChange
              }
            >
              <option
                value={
                  RELEASE_STATUSES.RELEASED
                }
              >
                {isTurkish
                  ? "Yayınlandı"
                  : "Released"}
              </option>

              <option
                value={
                  RELEASE_STATUSES.UPCOMING
                }
              >
                {isTurkish
                  ? "Yakında"
                  : "Upcoming"}
              </option>

              <option
                value={
                  RELEASE_STATUSES.CANCELLED
                }
              >
                {isTurkish
                  ? "İptal Edildi"
                  : "Cancelled"}
              </option>
            </select>

            <small>
              {form.releaseStatus ===
              RELEASE_STATUSES.UPCOMING
                ? isTurkish
                  ? "Ürün katalogda görünür ancak yayınlanmış ürün olarak kabul edilmez."
                  : "The product will appear in the catalogue but will not be treated as released."
                : form.releaseStatus ===
                    RELEASE_STATUSES.CANCELLED
                  ? isTurkish
                    ? "Ürün katalogda iptal edilmiş olarak tutulur."
                    : "The product remains in the catalogue as cancelled."
                  : isTurkish
                    ? "Ürün yayınlanmış olarak kabul edilir."
                    : "The product is treated as released."}
            </small>
          </label>

          <label className="admin-form-field">
            <span>
              {form.releaseStatus ===
              RELEASE_STATUSES.UPCOMING
                ? isTurkish
                  ? "Planlanan Çıkış Tarihi"
                  : "Planned Release Date"
                : isTurkish
                  ? "İlk Çıkış Tarihi"
                  : "First Release Date"}
            </span>

            <input
              type="month"
              name="releaseDate"
              value={
                form.releaseDate
              }
              onChange={
                handleChange
              }
            />

            {form.releaseStatus ===
              RELEASE_STATUSES.UPCOMING && (
              <small>
                {isTurkish
                  ? "Bu tarih bilgi amaçlıdır. Tarih geldiğinde ürün otomatik olarak yayınlanmış sayılmaz."
                  : "This date is informational. The product will not automatically become released when the date arrives."}
              </small>
            )}
          </label>

          <label className="admin-form-field admin-form-field-wide">
            <span>
              {isTurkish
                ? "Kutu Görseli Dosya Adı"
                : "Box Image File Name"}
            </span>

            <input
              type="text"
              name="boxImageFileName"
              disabled={saving}
              value={
                form
                  .boxImageFileName
              }
              onChange={
                handleChange
              }
              placeholder="02- Pokemon Scale World Snorlax.webp"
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
            onSelect={(file) => setForm(current => ({ ...current, imageFile: file, boxImageFileName: file.name, boxImagePath: "" }))}
          />
        </div>

        <section className="rerelease-editor">
          <div className="rerelease-editor-header">
            <div>
              <span className="rerelease-editor-label">
                {isTurkish
                  ? "Tekrar Üretim Tarihleri"
                  : "Reissue Dates"}
              </span>

              <p>
                {isTurkish
                  ? "Ürün tekrar üretildiyse bir veya daha fazla tarih ekle."
                  : "Add one or more dates if this product was reissued."}
              </p>
            </div>

            <button
              type="button"
              className="admin-secondary-button"
              onClick={
                addRereleaseDate
              }
            >
              +{" "}
              {isTurkish
                ? "Tarih Ekle"
                : "Add Date"}
            </button>
          </div>

          {form.rereleaseDates
            .length > 0 ? (
            <div className="rerelease-date-list">
              {form.rereleaseDates.map(
                (
                  date,
                  index
                ) => (
                  <div
                    key={`rerelease-${index}`}
                    className="rerelease-date-row"
                  >
                    <input
                      type="month"
                      value={date}
                      onChange={(
                        event
                      ) => {
                        updateRereleaseDate(
                          index,
                          event.target
                            .value
                        );
                      }}
                    />

                    <button
                      type="button"
                      className="rerelease-remove-button"
                      onClick={() => {
                        removeRereleaseDate(
                          index
                        );
                      }}
                      aria-label={
                        isTurkish
                          ? "Tekrar üretim tarihini kaldır"
                          : "Remove reissue date"
                      }
                    >
                      ×
                    </button>
                  </div>
                )
              )}
            </div>
          ) : (
            <p className="rerelease-empty">
              {isTurkish
                ? "Tekrar üretim tarihi eklenmedi."
                : "No reissue dates added."}
            </p>
          )}
        </section>

        {regionsError && (
          <p className="admin-form-error">
            {regionsError}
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
                {
                  form
                    .boxImageFileName
                }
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
                "Product preview"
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
              regionsLoading
            }
          >
            {saving
              ? isTurkish
                ? "Ürün Kaydediliyor..."
                : "Saving Product..."
              : isTurkish
                ? "Ürünü Kaydet"
                : "Save Product"}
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

function getSetErrorMessage(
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
    SET_NUMBER_REQUIRED: {
      tr:
        "Ürün numarasını gir.",
      en:
        "Enter the product number.",
    },

    REGION_REQUIRED: {
      tr:
        "Bir bölge seç.",
      en:
        "Select a region.",
    },

    ENGLISH_NAME_REQUIRED: {
      tr:
        "İngilizce ürün adını gir.",
      en:
        "Enter the English product name.",
    },

    JAPANESE_NAME_REQUIRED: {
      tr:
        "Kutuda yazan resmi ürün ismini gir.",
      en:
        "Enter the official product name shown on the box.",
    },

    PRODUCT_TYPE_REQUIRED: {
      tr:
        "Ürün türünü seç.",
      en:
        "Select a product type.",
    },

    INVALID_PRODUCT_TYPE: {
      tr:
        "Geçersiz ürün türü seçildi.",
      en:
        "An invalid product type was selected.",
    },

    EDITION_REQUIRED: {
      tr:
        "Satış kategorisini seç.",
      en:
        "Select an edition.",
    },

    INVALID_EDITION: {
      tr:
        "Geçersiz satış kategorisi seçildi.",
      en:
        "An invalid edition was selected.",
    },

    RELEASE_STATUS_REQUIRED: {
      tr:
        "Yayın durumunu seç.",
      en:
        "Select the release status.",
    },

    INVALID_RELEASE_STATUS: {
      tr:
        "Geçersiz yayın durumu seçildi.",
      en:
        "An invalid release status was selected.",
    },

    RELEASE_DATE_REQUIRED: {
      tr:
        "Çıkış tarihini seç.",
      en:
        "Select the release date.",
    },

    BOX_IMAGE_REQUIRED: {
      tr:
        "Kutu görselinin dosya adını gir.",
      en:
        "Enter the box image file name.",
    },

    SET_ALREADY_EXISTS: {
      tr:
        "Bu ürün numarası katalogda zaten bulunuyor.",
      en:
        "This product number already exists in the catalogue.",
    },

    REGION_NOT_FOUND: {
      tr:
        "Seçilen bölge Firestore’da bulunamadı.",
      en:
        "The selected region could not be found in Firestore.",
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
        ? "Ürün kaydedilemedi."
        : "The product could not be saved."
    )
  );
}

export default AddSetForm;
