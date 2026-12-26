import CatalogImagePicker from "../components/CatalogImagePicker";
import { useImagePreview } from "../hooks/useImagePreview";
import { imageUploadError } from "../services/catalogImageService";
import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  Link,
} from "react-router-dom";

import {
  useLanguage,
} from "../context/LanguageContext";

import useRegions from "../hooks/useRegions";
import useSets from "../hooks/useSets";

import {
  PRODUCT_TYPES,
  RELEASE_STATUSES,
  SET_EDITIONS,
  updateSet,
} from "../services/setService";

const emptyForm = {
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

  imagePositionX: 50,
  imagePositionY: 50,
  imageScale: 1,
};

function EditSets() {
  const {
    language,
  } = useLanguage();

  const {
    sets,
    setsLoading,
    setsError,
    reloadSets,
  } = useSets();

  const {
    regions,
    regionsLoading,
    regionsError,
  } = useRegions();

  const [
    selectedSetNumber,
    setSelectedSetNumber,
  ] = useState("");

  const [
    form,
    setForm,
  ] = useState(
    emptyForm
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

  const selectedSet =
    useMemo(() => {
      return (
        sets.find((set) => {
          const setNumber =
            set.setNumber ||
            set.id;

          return (
            setNumber ===
            selectedSetNumber
          );
        }) || null
      );
    }, [
      sets,
      selectedSetNumber,
    ]);

  const imagePreviewPath = useImagePreview(form.imageFile, "boxes", form.boxImageFileName, form.boxImagePath);

  const imageTransform =
    useMemo(() => {
      const offsetX =
        Number(
          form.imagePositionX
        ) - 50;

      const offsetY =
        Number(
          form.imagePositionY
        ) - 50;

      const scale =
        Number(
          form.imageScale
        ) || 1;

      return `translate(${offsetX}%, ${offsetY}%) scale(${scale})`;
    }, [
      form.imagePositionX,
      form.imagePositionY,
      form.imageScale,
    ]);

  useEffect(() => {
    if (!selectedSet) {
      setForm(
        emptyForm
      );

      setMessage("");
      setError("");

      return;
    }

    setForm({
      regionId:
        selectedSet.regionId ||
        "",

      englishName:
        selectedSet.englishName ||
        "",

      japaneseProductName:
        selectedSet
          .japaneseProductName ||
        "",

      productType:
        selectedSet.productType ||
        PRODUCT_TYPES.SET,

      edition:
        selectedSet.edition ||
        SET_EDITIONS.STANDARD,

      releaseStatus:
        selectedSet.releaseStatus ||
        RELEASE_STATUSES.RELEASED,

      releaseDate:
        selectedSet.releaseDate ||
        "",

      rereleaseDates:
        Array.isArray(
          selectedSet
            .rereleaseDates
        )
          ? [
              ...selectedSet
                .rereleaseDates,
            ]
          : [],

      boxImagePath: selectedSet.boxImagePath || "",
      imageFile: null,

      boxImageFileName:
        selectedSet
          .boxImageFileName ||
        "",

      imagePositionX:
        selectedSet
          .imagePositionX ??
        50,

      imagePositionY:
        selectedSet
          .imagePositionY ??
        50,

      imageScale:
        selectedSet
          .imageScale ??
        1,
    });

    setMessage("");
    setError("");
  }, [
    selectedSet,
  ]);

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

  function handleImageControl(
    event
  ) {
    const {
      name,
      value,
    } = event.target;

    setForm(
      (currentForm) => ({
        ...currentForm,

        [name]:
          Number(value),
      })
    );

    setMessage("");
    setError("");
  }

  function resetImagePosition() {
    setForm(
      (currentForm) => ({
        ...currentForm,

        imagePositionX: 50,
        imagePositionY: 50,
        imageScale: 1,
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

    if (
      !selectedSet ||
      saving
    ) {
      return;
    }

    setSaving(true);
    setMessage("");
    setError("");

    try {
      const setNumber =
        selectedSet.setNumber ||
        selectedSet.id;

      await updateSet({
        setNumber,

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

        imagePositionX:
          form.imagePositionX,

        imagePositionY:
          form.imagePositionY,

        imageScale:
          form.imageScale,
      });

      await reloadSets();

      setMessage(
        isTurkish
          ? `${setNumber} numaralı ürün güncellendi.`
          : `Product ${setNumber} was updated.`
      );
    } catch (saveError) {
      console.error(
        "Product could not be updated:",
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

  return (
    <section className="edit-sets-page">
      <Link
        to="/admin"
        className="set-details-back"
      >
        ←{" "}
        {isTurkish
          ? "Admin paneline dön"
          : "Back to admin"}
      </Link>

      <header className="page-heading">
        <p className="section-eyebrow">
          SCALEDEX ADMIN
        </p>

        <h1>
          {isTurkish
            ? "Set Düzenle"
            : "Edit Set"}
        </h1>

        <p>
          {isTurkish
            ? "Ürün bilgilerini, yayın durumunu ve görsel konumunu düzenle."
            : "Edit product information, release status and image positioning."}
        </p>
      </header>

      {setsLoading ||
      regionsLoading ? (
        <div className="catalogue-status-card">
          {isTurkish
            ? "Katalog yükleniyor..."
            : "Loading catalogue..."}
        </div>
      ) : setsError ||
        regionsError ? (
        <div className="catalogue-status-card catalogue-error-card">
          {setsError ||
            regionsError}
        </div>
      ) : (
        <div className="set-editor-layout">
          <aside className="set-editor-sidebar">
            <label className="admin-form-field">
              <span>
                {isTurkish
                  ? "Düzenlenecek Ürün"
                  : "Product to Edit"}
              </span>

              <select
                disabled={saving}
                value={
                  selectedSetNumber
                }
                onChange={(
                  event
                ) => {
                  setSelectedSetNumber(
                    event.target.value
                  );
                }}
              >
                <option value="">
                  {isTurkish
                    ? "Ürün seç"
                    : "Select product"}
                </option>

                {sets.map(
                  (set) => {
                    const setNumber =
                      set.setNumber ||
                      set.id;

                    return (
                      <option
                        key={set.id}
                        value={
                          setNumber
                        }
                      >
                        {setNumber}
                        {" · "}
                        {set.englishName}
                      </option>
                    );
                  }
                )}
              </select>
            </label>

            {selectedSet && (
              <article className="set-editor-preview">
                <div
                  className="set-editor-image set-editor-image-adjustable"
                >
                  {imagePreviewPath ? (
                    <img
                      src={
                        imagePreviewPath
                      }
                      alt={
                        form.englishName ||
                        "Product preview"
                      }
                      style={{
                        transform:
                          imageTransform,
                      }}
                    />
                  ) : (
                    <span>
                      📦
                    </span>
                  )}
                </div>

                <span className="set-editor-number">
                  #
                  {selectedSetNumber}
                </span>

                <h2>
                  {form.englishName}
                </h2>

                <p>
                  {
                    form
                      .japaneseProductName
                  }
                </p>

                <span
                  className={`release-status-preview release-status-preview-${form.releaseStatus}`}
                >
                  {getReleaseStatusLabel(
                    form.releaseStatus,
                    isTurkish
                  )}
                </span>
              </article>
            )}
          </aside>

          <section className="set-editor-panel">
            {!selectedSet ? (
              <div className="catalogue-status-card">
                {isTurkish
                  ? "Düzenlemek için bir ürün seç."
                  : "Select a product to edit."}
              </div>
            ) : (
              <form
                className="set-editor-form"
                onSubmit={
                  handleSubmit
                }
              >
                <div className="set-number-locked">
                  <span>
                    {isTurkish
                      ? "Ürün Numarası"
                      : "Product Number"}
                  </span>

                  <strong>
                    #
                    {selectedSetNumber}
                  </strong>

                  <small>
                    {isTurkish
                      ? "Ürün numarası değiştirilemez."
                      : "The product number cannot be changed."}
                  </small>
                </div>

                <div className="add-set-field-grid">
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
                    >
                      <option value="">
                        {isTurkish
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

                  <label className="admin-form-field">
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
                          RELEASE_STATUSES
                            .RELEASED
                        }
                      >
                        {isTurkish
                          ? "Yayınlandı"
                          : "Released"}
                      </option>

                      <option
                        value={
                          RELEASE_STATUSES
                            .UPCOMING
                        }
                      >
                        {isTurkish
                          ? "Yakında"
                          : "Upcoming"}
                      </option>

                      <option
                        value={
                          RELEASE_STATUSES
                            .CANCELLED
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
                          ? "Ürün duyuruldu ancak henüz piyasaya çıkmadı."
                          : "The product has been announced but has not been released yet."
                        : form.releaseStatus ===
                            RELEASE_STATUSES.CANCELLED
                          ? isTurkish
                            ? "Ürün iptal edilmiş olarak katalogda tutulur."
                            : "The product remains in the catalogue as cancelled."
                          : isTurkish
                            ? "Ürün piyasaya çıkmış olarak kabul edilir."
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
                          ? "Tarih geçse bile ürün otomatik olarak Yayınlandı durumuna geçmez."
                          : "The product will not automatically become Released when this date passes."}
                      </small>
                    )}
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
                    />
                  </label>
          <CatalogImagePicker
            file={form.imageFile}
            disabled={saving}
            isTurkish={isTurkish}
            onSelect={(file) => setForm(current => ({ ...current, imageFile: file, boxImageFileName: file.name, boxImagePath: "" }))}
          />
                </div>

                <section className="image-position-editor">
                  <div className="image-position-editor-header">
                    <div>
                      <span className="rerelease-editor-label">
                        {isTurkish
                          ? "Görsel Hizalama"
                          : "Image Alignment"}
                      </span>

                      <p>
                        {isTurkish
                          ? "Görseli kaydır, büyüt veya varsayılan konuma döndür."
                          : "Move, zoom or reset the product image."}
                      </p>
                    </div>

                    <button
                      type="button"
                      className="admin-secondary-button"
                      onClick={
                        resetImagePosition
                      }
                    >
                      {isTurkish
                        ? "Varsayılana Dön"
                        : "Reset"}
                    </button>
                  </div>

                  <label className="image-control-row">
                    <span>
                      {isTurkish
                        ? "Yatay Konum"
                        : "Horizontal Position"}
                    </span>

                    <input
                      type="range"
                      name="imagePositionX"
                      min="0"
                      max="100"
                      step="1"
                      value={
                        form.imagePositionX
                      }
                      onChange={
                        handleImageControl
                      }
                    />

                    <strong>
                      {
                        form.imagePositionX
                      }
                    </strong>
                  </label>

                  <label className="image-control-row">
                    <span>
                      {isTurkish
                        ? "Dikey Konum"
                        : "Vertical Position"}
                    </span>

                    <input
                      type="range"
                      name="imagePositionY"
                      min="0"
                      max="100"
                      step="1"
                      value={
                        form.imagePositionY
                      }
                      onChange={
                        handleImageControl
                      }
                    />

                    <strong>
                      {
                        form.imagePositionY
                      }
                    </strong>
                  </label>

                  <label className="image-control-row">
                    <span>
                      Zoom
                    </span>

                    <input
                      type="range"
                      name="imageScale"
                      min="0.5"
                      max="2"
                      step="0.05"
                      value={
                        form.imageScale
                      }
                      onChange={
                        handleImageControl
                      }
                    />

                    <strong>
                      {Number(
                        form.imageScale
                      ).toFixed(2)}
                      ×
                    </strong>
                  </label>
                </section>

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
                          ? "Ürün tekrar üretildiyse tarihlerini burada yönet."
                          : "Manage reissue dates here."}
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

                  {form
                    .rereleaseDates
                    .length > 0 ? (
                    <div className="rerelease-date-list">
                      {form.rereleaseDates.map(
                        (
                          date,
                          index
                        ) => (
                          <div
                            key={`edit-rerelease-${index}`}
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
                                  event.target.value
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
                        ? "Tekrar üretim tarihi yok."
                        : "No reissue dates."}
                    </p>
                  )}
                </section>

                <div className="add-set-actions">
                  <button
                    type="submit"
                    className="admin-primary-button"
                    disabled={saving}
                  >
                    {saving
                      ? isTurkish
                        ? "Kaydediliyor..."
                        : "Saving..."
                      : isTurkish
                        ? "Değişiklikleri Kaydet"
                        : "Save Changes"}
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
            )}
          </section>
        </div>
      )}
    </section>
  );
}

function getReleaseStatusLabel(
  status,
  isTurkish
) {
  if (
    status ===
    RELEASE_STATUSES.UPCOMING
  ) {
    return isTurkish
      ? "Yakında"
      : "Upcoming";
  }

  if (
    status ===
    RELEASE_STATUSES.CANCELLED
  ) {
    return isTurkish
      ? "İptal Edildi"
      : "Cancelled";
  }

  return isTurkish
    ? "Yayınlandı"
    : "Released";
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
    SET_NOT_FOUND: {
      tr: "Ürün bulunamadı.",
      en: "The product could not be found.",
    },

    REGION_REQUIRED: {
      tr: "Bir bölge seç.",
      en: "Select a region.",
    },

    REGION_NOT_FOUND: {
      tr: "Seçilen bölge bulunamadı.",
      en: "The selected region could not be found.",
    },

    ENGLISH_NAME_REQUIRED: {
      tr: "İngilizce ürün adını gir.",
      en: "Enter the English product name.",
    },

    JAPANESE_NAME_REQUIRED: {
      tr: "Kutuda yazan resmi ürün ismini gir.",
      en: "Enter the official product name shown on the box.",
    },

    PRODUCT_TYPE_REQUIRED: {
      tr: "Ürün türünü seç.",
      en: "Select a product type.",
    },

    INVALID_PRODUCT_TYPE: {
      tr: "Geçersiz ürün türü.",
      en: "Invalid product type.",
    },

    EDITION_REQUIRED: {
      tr: "Satış kategorisini seç.",
      en: "Select an edition.",
    },

    INVALID_EDITION: {
      tr: "Geçersiz satış kategorisi.",
      en: "Invalid edition.",
    },

    RELEASE_STATUS_REQUIRED: {
      tr: "Yayın durumunu seç.",
      en: "Select the release status.",
    },

    INVALID_RELEASE_STATUS: {
      tr: "Geçersiz yayın durumu.",
      en: "Invalid release status.",
    },

    RELEASE_DATE_REQUIRED: {
      tr: "Çıkış tarihini seç.",
      en: "Select the release date.",
    },

    BOX_IMAGE_REQUIRED: {
      tr: "Kutu görseli dosya adını gir.",
      en: "Enter the box image file name.",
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
        ? "Ürün güncellenemedi."
        : "The product could not be updated."
    )
  );
}

export default EditSets;
