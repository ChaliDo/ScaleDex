import CatalogImagePicker from "../components/CatalogImagePicker";
import { useImagePreview } from "../hooks/useImagePreview";
import { imageUploadError, resolveCatalogImage } from "../services/catalogImageService";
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

import useFigures from "../hooks/useFigures";
import useRegions from "../hooks/useRegions";

import {
  changeFigureNumber,
  FIGURE_KINDS,
  POKEMON_TYPES,
  updateFigureDetails,
} from "../services/figureService";

const emptyForm = {
  figureNumber: "",

  englishName: "",
  japaneseProductName: "",
  imageFileName: "",

  figureKind:
    FIGURE_KINDS.POKEMON,

  originRegion: "",

  imagePositionX: 50,
  imagePositionY: 50,
  imageScale: 1,

  nationalDexNumber: "",
  primaryType: "",
  secondaryType: "",
  heightM: "",
  weightKg: "",
};

function EditFigures() {
  const {
    language,
  } = useLanguage();

  const {
    figures,
    figuresLoading,
    figuresError,
    reloadFigures,
  } = useFigures();

  const {
    regions,
    regionsLoading,
    regionsError,
  } = useRegions();

  const [
    selectedFigureId,
    setSelectedFigureId,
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

  const selectedFigure =
    useMemo(
      () =>
        figures.find(
          (figure) =>
            figure.id ===
            selectedFigureId
        ) || null,
      [
        figures,
        selectedFigureId,
      ]
    );

  const setNumber =
    useMemo(() => {
      if (!selectedFigure) {
        return "";
      }

      const storedSetNumber =
        String(
          selectedFigure.setNumber ||
          ""
        ).trim();

      if (storedSetNumber) {
        return storedSetNumber;
      }

      return String(
        selectedFigure.id ||
        ""
      ).split("-")[0];
    }, [
      selectedFigure,
    ]);

  const proposedFigureId =
    useMemo(() => {
      if (
        !setNumber ||
        !form.figureNumber
      ) {
        return "";
      }

      const numericPart =
        String(
          form.figureNumber
        )
          .replace(
            /\D/g,
            ""
          )
          .trim();

      if (!numericPart) {
        return "";
      }

      const numberValue =
        Number(
          numericPart
        );

      if (
        !Number.isInteger(
          numberValue
        ) ||
        numberValue < 1 ||
        numberValue > 99
      ) {
        return "";
      }

      return `${setNumber}-${String(
        numberValue
      ).padStart(
        2,
        "0"
      )}`;
    }, [
      setNumber,
      form.figureNumber,
    ]);

  const imagePreviewPath = useImagePreview(form.imageFile, "figures", form.imageFileName, form.imagePath);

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
    if (!selectedFigure) {
      setForm(
        emptyForm
      );

      setMessage("");
      setError("");

      return;
    }

    const idParts =
      String(
        selectedFigure.id ||
        ""
      ).split("-");

    const existingFigureNumber =
      selectedFigure.figureNumber ||
      idParts[1] ||
      "";

    setForm({
      figureNumber:
        String(
          Number(
            existingFigureNumber
          )
        ).padStart(
          2,
          "0"
        ),

      englishName:
        selectedFigure.englishName ||
        "",

      japaneseProductName:
        selectedFigure
          .japaneseProductName ||
        "",

      imagePath: selectedFigure.imagePath || "",
      imageFile: null,

      imageFileName:
        selectedFigure
          .imageFileName ||
        "",

      figureKind:
        selectedFigure.figureKind ||
        FIGURE_KINDS.POKEMON,

      originRegion:
        selectedFigure.originRegion ||
        "",

      imagePositionX:
        selectedFigure
          .imagePositionX ??
        50,

      imagePositionY:
        selectedFigure
          .imagePositionY ??
        50,

      imageScale:
        selectedFigure
          .imageScale ??
        1,

      nationalDexNumber:
        selectedFigure
          .nationalDexNumber ??
        "",

      primaryType:
        selectedFigure.types?.[0] ||
        "",

      secondaryType:
        selectedFigure.types?.[1] ||
        "",

      heightM:
        selectedFigure.heightM ??
        "",

      weightKg:
        selectedFigure.weightKg ??
        "",
    });

    setMessage("");
    setError("");
  }, [
    selectedFigure,
  ]);

  const isPokemon =
    form.figureKind ===
    FIGURE_KINDS.POKEMON;

  const isTrainer =
    form.figureKind ===
    FIGURE_KINDS.TRAINER;

  const isAccessory =
    form.figureKind ===
    FIGURE_KINDS.ACCESSORY;

  const usesOriginRegion =
    isPokemon ||
    isTrainer;

  const detailsCompleted =
    useMemo(() => {
      if (isAccessory) {
        return true;
      }

      if (isTrainer) {
        return Boolean(
          String(
            form.originRegion ||
            ""
          ).trim()
        );
      }

      if (isPokemon) {
        const hasRegion =
          Boolean(
            String(
              form.originRegion ||
              ""
            ).trim()
          );

        const hasDexNumber =
          form.nationalDexNumber !==
            "" &&
          form.nationalDexNumber !==
            null &&
          form.nationalDexNumber !==
            undefined &&
          Number(
            form.nationalDexNumber
          ) > 0;

        const hasPrimaryType =
          Boolean(
            String(
              form.primaryType ||
              ""
            ).trim()
          );

        const hasHeight =
          form.heightM !== "" &&
          form.heightM !== null &&
          form.heightM !==
            undefined;

        const hasWeight =
          form.weightKg !== "" &&
          form.weightKg !== null &&
          form.weightKg !==
            undefined;

        return (
          hasRegion &&
          hasDexNumber &&
          hasPrimaryType &&
          hasHeight &&
          hasWeight
        );
      }

      return false;
    }, [
      form.originRegion,
      form.nationalDexNumber,
      form.primaryType,
      form.heightM,
      form.weightKg,
      isPokemon,
      isTrainer,
      isAccessory,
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
        ...(name === "imageFileName" ? { imageFile: null, imagePath: "" } : {}),
        [name]: value,
      })
    );

    setMessage("");
    setError("");
  }

  function handleFigureNumberChange(
    event
  ) {
    const value =
      event.target.value
        .replace(
          /\D/g,
          ""
        )
        .slice(
          0,
          2
        );

    setForm(
      (currentForm) => ({
        ...currentForm,

        figureNumber:
          value,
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

  async function handleSubmit(
    event
  ) {
    event.preventDefault();

    if (
      !selectedFigure ||
      saving
    ) {
      return;
    }

    setSaving(true);
    setMessage("");
    setError("");

    try {
      const resolvedImagePath = await resolveCatalogImage("figures", form.imageFileName, form.imagePath, form.imageFile);
      let workingFigureId =
        selectedFigure.id;

      if (
        proposedFigureId &&
        proposedFigureId !==
          selectedFigure.id
      ) {
        workingFigureId =
          await changeFigureNumber({
            figureId:
              selectedFigure.id,

            figureNumber:
              form.figureNumber,
          });
      }

      await updateFigureDetails({
        figureId:
          workingFigureId,

        englishName:
          form.englishName,

        japaneseProductName:
          form
            .japaneseProductName,

        imageFileName:
          form.imageFileName,
        imagePath: resolvedImagePath,

        figureKind:
          form.figureKind,

        originRegion:
          form.originRegion,

        imagePositionX:
          form.imagePositionX,

        imagePositionY:
          form.imagePositionY,

        imageScale:
          form.imageScale,

        nationalDexNumber:
          form.nationalDexNumber,

        primaryType:
          form.primaryType,

        secondaryType:
          form.secondaryType,

        heightM:
          form.heightM,

        weightKg:
          form.weightKg,
      });

      await reloadFigures();

      setSelectedFigureId(
        workingFigureId
      );

      setMessage(
        isTurkish
          ? `${workingFigureId} başarıyla güncellendi.`
          : `${workingFigureId} was updated successfully.`
      );
    } catch (saveError) {
      console.error(
        "Figure could not be updated:",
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

  if (
    figuresLoading ||
    regionsLoading
  ) {
    return (
      <section className="catalogue-status-card">
        {isTurkish
          ? "Katalog yükleniyor..."
          : "Loading catalogue..."}
      </section>
    );
  }

  if (
    figuresError ||
    regionsError
  ) {
    return (
      <section className="catalogue-status-card catalogue-error-card">
        {figuresError ||
          regionsError}
      </section>
    );
  }

  return (
    <section className="edit-figures-page">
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
            ? "Figür Düzenle"
            : "Edit Figure"}
        </h1>

        <p>
          {isTurkish
            ? "Figür bilgilerini, sırasını ve görsel konumunu düzenle."
            : "Edit figure information, order and image positioning."}
        </p>
      </header>

      <div className="figure-editor-layout">
        <aside className="figure-editor-sidebar">
          <label className="admin-form-field">
            <span>
              {isTurkish
                ? "Düzenlenecek Figür"
                : "Figure to Edit"}
            </span>

            <select
              disabled={saving}
                value={
                selectedFigureId
              }
              onChange={(
                event
              ) => {
                setSelectedFigureId(
                  event.target.value
                );
              }}
            >
              <option value="">
                {isTurkish
                  ? "Figür seç"
                  : "Select figure"}
              </option>

              {figures.map(
                (figure) => (
                  <option
                    key={
                      figure.id
                    }
                    value={
                      figure.id
                    }
                  >
                    {figure.id}
                    {" · "}
                    {
                      figure
                        .englishName
                    }
                  </option>
                )
              )}
            </select>
          </label>

          {selectedFigure && (
            <article className="figure-editor-preview">
              <div className="figure-editor-image set-editor-image-adjustable">
                {imagePreviewPath ? (
                  <img
                    src={
                      imagePreviewPath
                    }
                    alt={
                      form.englishName ||
                      "Figure preview"
                    }
                    style={{
                      transform:
                        imageTransform,
                    }}
                  />
                ) : (
                  <span>
                    ⚡
                  </span>
                )}
              </div>

              <span className="figure-editor-id">
                {proposedFigureId ||
                  selectedFigure.id}
              </span>

              <h2>
                {
                  form.englishName
                }
              </h2>

              <p>
                {
                  form
                    .japaneseProductName
                }
              </p>

              <div
                className={
                  detailsCompleted
                    ? "figure-details-status figure-details-status-complete"
                    : "figure-details-status figure-details-status-incomplete"
                }
              >
                {detailsCompleted
                  ? isTurkish
                    ? "✓ Bilgiler tamamlandı"
                    : "✓ Details complete"
                  : isTurkish
                    ? "⚠ Eksik bilgi var"
                    : "⚠ Missing information"}
              </div>
            </article>
          )}
        </aside>

        <section className="figure-editor-panel">
          {!selectedFigure ? (
            <div className="catalogue-status-card">
              {isTurkish
                ? "Düzenlemek için bir figür seç."
                : "Select a figure to edit."}
            </div>
          ) : (
            <form
              className="figure-details-form"
              onSubmit={
                handleSubmit
              }
            >
              <div className="set-number-locked">
                <span>
                  {isTurkish
                    ? "Mevcut Figür Kimliği"
                    : "Current Figure ID"}
                </span>

                <strong>
                  {
                    selectedFigure.id
                  }
                </strong>

                <small>
                  {isTurkish
                    ? "Bağlı olduğu set değiştirilemez. Figür sırası değişirse kimlik otomatik güncellenir."
                    : "The linked set cannot be changed. Changing the figure number automatically updates its ID."}
                </small>
              </div>

              <div className="add-set-field-grid">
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
                      handleFigureNumberChange
                    }
                    inputMode="numeric"
                    maxLength={2}
                    placeholder="01"
                  />

                  <small>
                    {isTurkish
                      ? "01–99 arasında gir. Kimlik set numarasıyla otomatik oluşturulur."
                      : "Enter 01–99. The ID is automatically created from the set number."}
                  </small>
                </label>

                <div className="set-number-locked">
                  <span>
                    {isTurkish
                      ? "Yeni Figür Kimliği"
                      : "New Figure ID"}
                  </span>

                  <strong>
                    {proposedFigureId ||
                      "—"}
                  </strong>

                  <small>
                    {proposedFigureId ===
                    selectedFigure.id
                      ? isTurkish
                        ? "Kimlik değişmeyecek."
                        : "The ID will not change."
                      : isTurkish
                        ? "Kaydettiğinde paket bağlantıları da otomatik güncellenecek."
                        : "Package references will also be updated when saved."}
                  </small>
                </div>

                <label className="admin-form-field admin-form-field-wide">
                  <span>
                    {isTurkish
                      ? "İngilizce Figür Adı"
                      : "English Figure Name"}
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
                      ? "Kutuda nasıl yazıyorsa aynen gir."
                      : "Enter it exactly as shown on the box."}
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
                  />

                  <small>
                    {isTurkish
                      ? "Figür sırasını değiştirmek görsel dosyasının adını otomatik değiştirmez."
                      : "Changing the figure number does not automatically rename the image file."}
                  </small>
                </label>
          <CatalogImagePicker
            file={form.imageFile}
            disabled={saving}
            isTurkish={isTurkish}
            onSelect={(file) => setForm(current => ({ ...current, imageFile: file, imageFileName: file.name, imagePath: "" }))}
          />

                <label className="admin-form-field admin-form-field-wide">
                  <span>
                    {isTurkish
                      ? "Figür Türü"
                      : "Figure Category"}
                  </span>

                  <select
                    name="figureKind"
                    value={
                      form.figureKind
                    }
                    onChange={
                      handleChange
                    }
                  >
                    <option
                      value={
                        FIGURE_KINDS
                          .POKEMON
                      }
                    >
                      Pokémon
                    </option>

                    <option
                      value={
                        FIGURE_KINDS
                          .TRAINER
                      }
                    >
                      Trainer
                    </option>

                    <option
                      value={
                        FIGURE_KINDS
                          .ACCESSORY
                      }
                    >
                      Accessory
                    </option>
                  </select>
                </label>

                {usesOriginRegion && (
                  <label className="admin-form-field admin-form-field-wide">
                    <span>
                      {isTurkish
                        ? "Köken Bölgesi"
                        : "Origin Region"}
                    </span>

                    <select
                      name="originRegion"
                      value={
                        form.originRegion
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
                )}

                {isPokemon && (
                  <>
                    <label className="admin-form-field">
                      <span>
                        National Pokédex No.
                      </span>

                      <input
                        type="number"
                        name="nationalDexNumber"
                        value={
                          form
                            .nationalDexNumber
                        }
                        onChange={
                          handleChange
                        }
                        min="1"
                        step="1"
                      />
                    </label>

                    <label className="admin-form-field">
                      <span>
                        {isTurkish
                          ? "Birincil Tür"
                          : "Primary Type"}
                      </span>

                      <select
                        name="primaryType"
                        value={
                          form.primaryType
                        }
                        onChange={
                          handleChange
                        }
                      >
                        <option value="">
                          {isTurkish
                            ? "Tür seç"
                            : "Select type"}
                        </option>

                        {POKEMON_TYPES.map(
                          (type) => (
                            <option
                              key={
                                type
                              }
                              value={
                                type
                              }
                            >
                              {formatTypeName(
                                type
                              )}
                            </option>
                          )
                        )}
                      </select>
                    </label>

                    <label className="admin-form-field">
                      <span>
                        {isTurkish
                          ? "İkincil Tür"
                          : "Secondary Type"}
                      </span>

                      <select
                        name="secondaryType"
                        value={
                          form
                            .secondaryType
                        }
                        onChange={
                          handleChange
                        }
                      >
                        <option value="">
                          {isTurkish
                            ? "İkinci tür yok"
                            : "No secondary type"}
                        </option>

                        {POKEMON_TYPES.map(
                          (type) => (
                            <option
                              key={
                                type
                              }
                              value={
                                type
                              }
                            >
                              {formatTypeName(
                                type
                              )}
                            </option>
                          )
                        )}
                      </select>
                    </label>

                    <label className="admin-form-field">
                      <span>
                        {isTurkish
                          ? "Boy (metre)"
                          : "Height (metres)"}
                      </span>

                      <input
                        type="text"
                        name="heightM"
                        value={
                          form.heightM
                        }
                        onChange={
                          handleChange
                        }
                        inputMode="decimal"
                      />
                    </label>

                    <label className="admin-form-field">
                      <span>
                        {isTurkish
                          ? "Kilo (kg)"
                          : "Weight (kg)"}
                      </span>

                      <input
                        type="text"
                        name="weightKg"
                        value={
                          form.weightKg
                        }
                        onChange={
                          handleChange
                        }
                        inputMode="decimal"
                      />
                    </label>
                  </>
                )}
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
                        ? "Figürü kaydır, büyüt veya varsayılan konuma döndür."
                        : "Move, zoom or reset the figure image."}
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

              {isTrainer && (
                <div className="figure-kind-note">
                  {isTurkish
                    ? "Trainer için köken bölgesi kaydedilir. Pokédex, tür, boy ve kilo bilgileri kullanılmaz."
                    : "Origin region is stored for trainers. Pokédex, type, height and weight are not used."}
                </div>
              )}

              {isAccessory && (
                <div className="figure-kind-note">
                  {isTurkish
                    ? "Aksesuar kayıtlarında köken bölgesi ve Pokémon bilgileri kullanılmaz."
                    : "Origin region and Pokémon-specific information are not used for accessories."}
                </div>
              )}

              <div
                className={
                  detailsCompleted
                    ? "figure-details-status figure-details-status-complete"
                    : "figure-details-status figure-details-status-incomplete"
                }
              >
                {detailsCompleted
                  ? isTurkish
                    ? "✓ Bilgiler tamamlandı"
                    : "✓ Details complete"
                  : isTurkish
                    ? "⚠ Eksik bilgi var"
                    : "⚠ Missing information"}
              </div>

              <div className="add-set-actions">
                <button
                  type="submit"
                  className="admin-primary-button"
                  disabled={
                    saving ||
                    !proposedFigureId
                  }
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
    </section>
  );
}

function formatTypeName(
  type
) {
  if (!type) {
    return "";
  }

  return (
    type.charAt(0).toUpperCase() +
    type.slice(1)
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
    FIGURE_NOT_FOUND: {
      tr:
        "Figür bulunamadı.",
      en:
        "The figure could not be found.",
    },

    FIGURE_NUMBER_REQUIRED: {
      tr:
        "Figür sırasını gir.",
      en:
        "Enter the figure number.",
    },

    INVALID_FIGURE_NUMBER: {
      tr:
        "Figür sırası 01 ile 99 arasında olmalı.",
      en:
        "The figure number must be between 01 and 99.",
    },

    FIGURE_ALREADY_EXISTS: {
      tr:
        "Bu sette bu figür sırası zaten kullanılıyor.",
      en:
        "This figure number is already in use in this set.",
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
        "Figür görseli dosya adını gir.",
      en:
        "Enter the figure image file name.",
    },

    INVALID_FIGURE_KIND: {
      tr:
        "Geçersiz figür türü.",
      en:
        "Invalid figure category.",
    },

    ORIGIN_REGION_REQUIRED: {
      tr:
        "Pokémon veya Trainer için köken bölgesini seç.",
      en:
        "Select an origin region for the Pokémon or Trainer.",
    },

    INVALID_ORIGIN_REGION: {
      tr:
        "Seçilen köken bölgesi Firestore'da bulunamadı.",
      en:
        "The selected origin region could not be found in Firestore.",
    },

    INVALID_DEX_NUMBER: {
      tr:
        "Geçerli bir National Pokédex numarası gir.",
      en:
        "Enter a valid National Pokédex number.",
    },

    INVALID_HEIGHT: {
      tr:
        "Boy bilgisini sayı olarak gir.",
      en:
        "Enter the height as a number.",
    },

    INVALID_WEIGHT: {
      tr:
        "Kilo bilgisini sayı olarak gir.",
      en:
        "Enter the weight as a number.",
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
        ? "Figür güncellenemedi."
        : "The figure could not be updated."
    )
  );
}

export default EditFigures;
