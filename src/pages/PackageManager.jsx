import CatalogImagePicker from "../components/CatalogImagePicker";
import { imageUploadError } from "../services/catalogImageService";
import { packageImagePath } from "../services/catalogImagePolicy.mjs";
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

import useSets from "../hooks/useSets";

import {
  getFiguresBySet,
} from "../services/figureService";

import {
  getPackagesBySet,
  PACKAGE_TYPES,
  savePackage,
} from "../services/packageService";


/* =========================================================
   EMPTY VARIANT
========================================================= */

function createEmptyVariant(
  id
) {
  return {
    id,

    englishName:
      "",

    japaneseName:
      "",

    figureIds:
      [],
  };
}


/* =========================================================
   PACKAGE ID HELPERS
========================================================= */

function normalizeSetNumber(
  value
) {
  const raw =
    String(
      value ||
      ""
    )
      .trim()
      .replace(
        /\D/g,
        ""
      );


  if (!raw) {
    return "";
  }


  return raw.padStart(
    3,
    "0"
  );
}


function normalizePackageNumber(
  value
) {
  const raw =
    String(
      value ||
      ""
    )
      .trim()
      .replace(
        /\D/g,
        ""
      );


  if (!raw) {
    return "";
  }


  return raw.padStart(
    2,
    "0"
  );
}


function createFullPackageId(
  setNumber,
  packageNumber
) {
  const normalizedSetNumber =
    normalizeSetNumber(
      setNumber
    );


  const normalizedPackageNumber =
    normalizePackageNumber(
      packageNumber
    );


  if (
    !normalizedSetNumber ||
    !normalizedPackageNumber
  ) {
    return "";
  }


  return (
    `${normalizedSetNumber}-${normalizedPackageNumber}`
  );
}


function createPackageImageFileName(
  setNumber,
  packageNumber
) {
  const packageId =
    createFullPackageId(
      setNumber,
      packageNumber
    );


  if (!packageId) {
    return "";
  }


  return (
    `${packageId}.jpg`
  );
}


function createVariantImageFileName(
  setNumber,
  packageNumber,
  variantId
) {
  const packageId =
    createFullPackageId(
      setNumber,
      packageNumber
    );


  const normalizedVariantId =
    String(
      variantId ||
      ""
    )
      .trim()
      .toUpperCase();


  if (
    !packageId ||
    !normalizedVariantId
  ) {
    return "";
  }


  return (
    `${packageId}-${normalizedVariantId}.jpg`
  );
}


/* =========================================================
   PACKAGE MANAGER
========================================================= */

function PackageManager() {
  const {
    language,
  } = useLanguage();


  const {
    sets,
    setsLoading,
    setsError,
  } = useSets();


  const isTurkish =
    language === "tr";


  const [
    selectedSetNumber,
    setSelectedSetNumber,
  ] = useState("");


  const [
    figures,
    setFigures,
  ] = useState([]);


  const [
    packages,
    setPackages,
  ] = useState([]);


  const [
    selectedPackageNumber,
    setSelectedPackageNumber,
  ] = useState("");


  const [
    englishName,
    setEnglishName,
  ] = useState("");


  const [
    japaneseName,
    setJapaneseName,
  ] = useState("");


  const [
    packageType,
    setPackageType,
  ] = useState(
    PACKAGE_TYPES.FIXED
  );


  const [
    selectedFigureIds,
    setSelectedFigureIds,
  ] = useState([]);


  const [
    variants,
    setVariants,
  ] = useState([
    createEmptyVariant(
      "A"
    ),

    createEmptyVariant(
      "B"
    ),
  ]);


  const [
    loadingContent,
    setLoadingContent,
  ] = useState(false);


  const [packageImage, setPackageImage] = useState({file: null, path: ""});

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


  /* =======================================================
     SELECTED SET
  ======================================================= */

  const selectedSet =
    useMemo(
      () => {
        return (
          sets.find(
            (
              set
            ) => {
              const setNumber =
                String(
                  set.setNumber ||
                  set.id ||
                  ""
                ).trim();


              return (
                setNumber ===
                selectedSetNumber
              );
            }
          ) ||
          null
        );
      },
      [
        sets,
        selectedSetNumber,
      ]
    );


  /* =======================================================
     PACKAGE IDS
  ======================================================= */

  const fullPackageId =
    useMemo(
      () =>
        createFullPackageId(
          selectedSetNumber,
          selectedPackageNumber
        ),
      [
        selectedSetNumber,
        selectedPackageNumber,
      ]
    );


  const packageImageFileName =
    useMemo(
      () =>
        createPackageImageFileName(
          selectedSetNumber,
          selectedPackageNumber
        ),
      [
        selectedSetNumber,
        selectedPackageNumber,
      ]
    );


  /* =======================================================
     LOAD SET CONTENT
  ======================================================= */

  useEffect(() => {
    let cancelled =
      false;


    async function loadSetContent() {
      if (!selectedSetNumber) {
        setFigures(
          []
        );

        setPackages(
          []
        );

        resetPackageForm();

        return;
      }


      setLoadingContent(
        true
      );

      setError(
        ""
      );

      setMessage(
        ""
      );


      try {
        const nextFigures =
          await getFiguresBySet(
            selectedSetNumber
          );


        const nextPackages =
          await getPackagesBySet(
            selectedSetNumber
          );


        if (cancelled) {
          return;
        }


        setFigures(
          Array.isArray(
            nextFigures
          )
            ? nextFigures
            : []
        );


        setPackages(
          Array.isArray(
            nextPackages
          )
            ? nextPackages
            : []
        );


        resetPackageForm();

      } catch (
        loadError
      ) {
        console.error(
          "Package data could not be loaded:",
          loadError
        );


        if (!cancelled) {
          setError(
            loadError?.message ||
            (
              isTurkish
                ? "Paket bilgileri yüklenemedi."
                : "Package information could not be loaded."
            )
          );


          setFigures(
            []
          );

          setPackages(
            []
          );
        }

      } finally {
        if (!cancelled) {
          setLoadingContent(
            false
          );
        }
      }
    }


    loadSetContent();


    return () => {
      cancelled =
        true;
    };

  }, [
    selectedSetNumber,
    isTurkish,
  ]);


  /* =======================================================
     RESET
  ======================================================= */

  function resetPackageForm() {
    setPackageImage({file: null, path: ""});
    setSelectedPackageNumber(
      ""
    );

    setEnglishName(
      ""
    );

    setJapaneseName(
      ""
    );


    setPackageType(
      PACKAGE_TYPES.FIXED
    );


    setSelectedFigureIds(
      []
    );


    setVariants([
      createEmptyVariant(
        "A"
      ),

      createEmptyVariant(
        "B"
      ),
    ]);


    setMessage(
      ""
    );

    setError(
      ""
    );
  }


  /* =======================================================
     PACKAGE NUMBER
  ======================================================= */

  function handlePackageNumberChange(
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


    setPackageImage({file: null, path: ""});
    setSelectedPackageNumber(
      value
    );


    setMessage(
      ""
    );

    setError(
      ""
    );


    if (!value) {
      resetPackageForm();
      return;
    }


    const normalizedNumber =
      value.padStart(
        2,
        "0"
      );


    const existingPackage =
      packages.find(
        (
          packageData
        ) =>
          packageData.packageNumber ===
            normalizedNumber ||
          packageData.id ===
            normalizedNumber
      );


    if (
      existingPackage
    ) {
      loadPackageIntoForm(
        existingPackage
      );

    } else {
      setEnglishName(
        ""
      );

      setJapaneseName(
        ""
      );


      setPackageType(
        PACKAGE_TYPES.FIXED
      );


      setSelectedFigureIds(
        []
      );


      setVariants([
        createEmptyVariant(
          "A"
        ),

        createEmptyVariant(
          "B"
        ),
      ]);
    }
  }


  /* =======================================================
     LOAD EXISTING PACKAGE
  ======================================================= */

  function loadPackageIntoForm(
    packageData
  ) {
    setPackageImage({file: null, path: packageData.imagePath || ""});
    const number =
      packageData.packageNumber ||
      packageData.id;


    setSelectedPackageNumber(
      number
    );


    setEnglishName(
      packageData.englishName ||
      ""
    );


    setJapaneseName(
      packageData.japaneseName ||
      ""
    );


    const nextType =
      packageData.packageType ||
      PACKAGE_TYPES.FIXED;


    setPackageType(
      nextType
    );


    setSelectedFigureIds(
      Array.isArray(
        packageData.figureIds
      )
        ? packageData.figureIds
        : []
    );


    if (
      nextType ===
        PACKAGE_TYPES.VARIANT &&
      Array.isArray(
        packageData.variants
      ) &&
      packageData.variants.length >
        0
    ) {
      setVariants(
        packageData.variants
      );

    } else {
      setVariants([
        createEmptyVariant(
          "A"
        ),

        createEmptyVariant(
          "B"
        ),
      ]);
    }


    setMessage(
      ""
    );

    setError(
      ""
    );
  }


  /* =======================================================
     PACKAGE TYPE
  ======================================================= */

  function handlePackageTypeChange(
    event
  ) {
    const nextType =
      event.target.value;


    setPackageType(
      nextType
    );


    setMessage(
      ""
    );

    setError(
      ""
    );


    if (
      nextType ===
        PACKAGE_TYPES.VARIANT &&
      variants.length <
        2
    ) {
      setVariants([
        createEmptyVariant(
          "A"
        ),

        createEmptyVariant(
          "B"
        ),
      ]);
    }
  }


  /* =======================================================
     FIGURE TOGGLE
  ======================================================= */

  function toggleFixedFigure(
    figureId
  ) {
    setSelectedFigureIds(
      (
        currentIds
      ) =>
        toggleId(
          currentIds,
          figureId
        )
    );


    setMessage(
      ""
    );
  }


  function toggleVariantFigure(
    variantIndex,
    figureId
  ) {
    setVariants(
      (
        currentVariants
      ) =>
        currentVariants.map(
          (
            variant,
            index
          ) => {
            if (
              index !==
              variantIndex
            ) {
              return variant;
            }


            return {
              ...variant,

              figureIds:
                toggleId(
                  variant.figureIds,
                  figureId
                ),
            };
          }
        )
    );


    setMessage(
      ""
    );
  }


  /* =======================================================
     VARIANT FIELD
  ======================================================= */

  function updateVariantField(
    variantIndex,
    field,
    value
  ) {
    setVariants(
      (
        currentVariants
      ) =>
        currentVariants.map(
          (
            variant,
            index
          ) =>
            index ===
            variantIndex
              ? {
                  ...variant,

                  [field]:
                    value,
                }
              : variant
        )
    );
  }


  /* =======================================================
     ADD VARIANT
  ======================================================= */

  function addVariant() {
    setVariants(
      (
        currentVariants
      ) => {
        const nextId =
          String.fromCharCode(
            65 +
            currentVariants.length
          );


        return [
          ...currentVariants,

          createEmptyVariant(
            nextId
          ),
        ];
      }
    );
  }


  /* =======================================================
     REMOVE VARIANT
  ======================================================= */

  function removeVariant(
    variantIndex
  ) {
    setVariants(
      (
        currentVariants
      ) => {
        if (
          currentVariants.length <=
          2
        ) {
          return currentVariants;
        }


        return currentVariants
          .filter(
            (
              _,
              index
            ) =>
              index !==
              variantIndex
          )
          .map(
            (
              variant,
              index
            ) => ({
              ...variant,

              id:
                String.fromCharCode(
                  65 +
                  index
                ),
            })
          );
      }
    );
  }


  /* =======================================================
     SAVE PACKAGE
  ======================================================= */

  async function handleSavePackage(
    event
  ) {
    event.preventDefault();


    if (saving) {
      return;
    }


    setMessage(
      ""
    );

    setError(
      ""
    );


    setSaving(
      true
    );


    try {
      const normalizedPackageNumber =
        normalizePackageNumber(
          selectedPackageNumber
        );


      await savePackage({
        setNumber:
          selectedSetNumber,

        packageNumber:
          normalizedPackageNumber,

        englishName,

        japaneseName,

        packageType,

        figureIds:
          selectedFigureIds,

        variants,
        imageFile: packageImage.file,
        imagePath: packageImage.path,
      });


      const nextPackages =
        await getPackagesBySet(
          selectedSetNumber
        );


      setPackages(
        Array.isArray(
          nextPackages
        )
          ? nextPackages
          : []
      );


      const saved = nextPackages.find(item => item.packageNumber === normalizedPackageNumber);
      if (saved) loadPackageIntoForm(saved);
      else setSelectedPackageNumber(normalizedPackageNumber);


      setMessage(
        isTurkish
          ? `Paket ${createFullPackageId(
              selectedSetNumber,
              normalizedPackageNumber
            )} kaydedildi.`
          : `Package ${createFullPackageId(
              selectedSetNumber,
              normalizedPackageNumber
            )} was saved.`
      );

    } catch (
      saveError
    ) {
      console.error(
        "Package could not be saved:",
        saveError
      );


      setError(
        getPackageErrorMessage(
          saveError,
          isTurkish
        )
      );

    } finally {
      setSaving(
        false
      );
    }
  }


  /* =======================================================
     LOADING
  ======================================================= */

  if (setsLoading) {
    return (
      <section className="catalogue-status-card">

        {isTurkish
          ? "Setler yükleniyor..."
          : "Loading sets..."}

      </section>
    );
  }


  if (setsError) {
    return (
      <section className="catalogue-status-card catalogue-error-card">

        {setsError}

      </section>
    );
  }


  /* =======================================================
     PAGE
  ======================================================= */

  return (
    <section className="package-manager-page">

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
            ? "Paket Yönetimi"
            : "Package Manager"}
        </h1>


        <p>
          {isTurkish
            ? "Set paketlerini, içeriklerini ve paket görsel dosya adlarını yönet."
            : "Manage set packages, contents and package image filenames."}
        </p>

      </header>


      <div className="package-manager-layout">

        {/* =================================================
            SIDEBAR
        ================================================= */}

        <aside className="package-manager-sidebar">

          <label className="admin-form-field">

            <span>
              Set
            </span>


            <select
              disabled={saving}
              value={
                selectedSetNumber
              }
              onChange={
                (
                  event
                ) =>
                  setSelectedSetNumber(
                    event.target.value
                  )
              }
            >

              <option value="">
                {isTurkish
                  ? "Set seç"
                  : "Select set"}
              </option>


              {sets.map(
                (
                  set
                ) => {
                  const number =
                    String(
                      set.setNumber ||
                      set.id ||
                      ""
                    ).trim();


                  return (
                    <option
                      key={
                        set.id
                      }
                      value={
                        number
                      }
                    >
                      {number}
                      {" · "}
                      {set.englishName}
                    </option>
                  );
                }
              )}

            </select>

          </label>


          {selectedSet && (

            <div className="package-selected-set">

              <span>
                SET ID
              </span>


              <strong>
                {normalizeSetNumber(
                  selectedSetNumber
                )}
              </strong>


              <small>
                {selectedSet.englishName}
              </small>


              <small>
                {figures.length}{" "}
                {isTurkish
                  ? "figür"
                  : "figures"}
              </small>

            </div>

          )}


          {/* ===============================================
              EXISTING PACKAGES
          =============================================== */}

          {packages.length >
            0 && (

            <section className="existing-packages">

              <span className="package-section-label">
                {isTurkish
                  ? "Mevcut Paketler"
                  : "Existing Packages"}
              </span>


              <div className="existing-package-list">

                {packages.map(
                  (
                    packageData
                  ) => {
                    const packageId =
                      createFullPackageId(
                        selectedSetNumber,
                        packageData.packageNumber ||
                        packageData.id
                      );


                    return (
                      <button
                        key={
                          packageData.id
                        }
                        type="button"
                        className="existing-package-button"
                        disabled={saving}
                        onClick={
                          () =>
                            loadPackageIntoForm(
                              packageData
                            )
                        }
                      >

                        <div>

                          <small>
                            PACKAGE ID
                          </small>


                          <strong>
                            {packageId}
                          </strong>


                          <span>
                            {packageData.englishName}
                          </span>


                          <small>
                            {packageData.japaneseName}
                          </small>

                        </div>


                        <span>
                          {packageData.packageType ===
                          PACKAGE_TYPES.VARIANT
                            ? (
                                isTurkish
                                  ? "Varyant"
                                  : "Variant"
                              )
                            : (
                                isTurkish
                                  ? "Sabit"
                                  : "Fixed"
                              )}
                        </span>

                      </button>
                    );
                  }
                )}

              </div>

            </section>

          )}

        </aside>


        {/* =================================================
            MAIN PANEL
        ================================================= */}

        <section className="package-manager-panel">

          {!selectedSetNumber ? (

            <div className="catalogue-status-card">

              {isTurkish
                ? "Bir set seç."
                : "Select a set."}

            </div>

          ) : loadingContent ? (

            <div className="catalogue-status-card">

              {isTurkish
                ? "Yükleniyor..."
                : "Loading..."}

            </div>

          ) : error ? (

            <div className="catalogue-status-card catalogue-error-card">

              {error}

            </div>

          ) : (

            <form
              className="package-manager-form"
              onSubmit={
                handleSavePackage
              }
            >

              {/* ===========================================
                  PACKAGE IMAGE INFO
              =========================================== */}

              <section className="catalogue-status-card">

                <p className="section-eyebrow">
                  PACKAGE IMAGE
                </p>


                <h3>
                  {fullPackageId ||
                    (
                      isTurkish
                        ? "Paket numarası seç"
                        : "Choose package number"
                    )}
                </h3>


                {fullPackageId && (

                  <>
                    {packageType ===
                    PACKAGE_TYPES.VARIANT ? (

                      <div className="package-image-file-list">

                        <p>
                          {isTurkish
                            ? "Her varyant için yeni görsel seç veya mevcut görseli koru:"
                            : "Choose a new image for each variant or keep the existing image:"}
                        </p>


                        {variants.map(
                          (
                            variant
                          ) => {
                            const fileName =
                              createVariantImageFileName(
                                selectedSetNumber,
                                selectedPackageNumber,
                                variant.id
                              );


                            return (
                              <div
                                key={
                                  variant.id
                                }
                                className="package-image-file-item"
                              >

                                <span>
                                  {isTurkish
                                    ? `Varyant ${variant.id}`
                                    : `Variant ${variant.id}`}
                                </span>


                                <strong>
                                  {fileName}
                                </strong>


                                <small>
                                  public/images/packages/
                                  {fileName}
                                </small>
                                <CatalogImagePicker
                                  key={fullPackageId + "-" + variant.id}
                                  file={variant.imageFile}
                                  disabled={saving}
                                  isTurkish={isTurkish}
                                  existingPath={packageImagePath({setNumber: selectedSetNumber, packageNumber: selectedPackageNumber}, variant)}
                                  showPreview
                                  onSelect={file => setVariants(current => current.map(v => v.id === variant.id ? {...v, imageFile: file} : v))}
                                />

                              </div>
                            );
                          }
                        )}

                      </div>

                    ) : (

                      <>
                        <p>
                          {isTurkish
                            ? "Yeni görsel seç veya mevcut dosyayı kullan:"
                            : "Choose a new image or keep the existing file:"}
                        </p>


                        <strong>
                          {packageImageFileName}
                        </strong>


                        <p>
                          public/images/packages/
                          {packageImageFileName}
                        </p>
                        <CatalogImagePicker
                          key={fullPackageId}
                          file={packageImage.file}
                          disabled={saving}
                          isTurkish={isTurkish}
                          existingPath={packageImage.path || packageImagePath({setNumber: selectedSetNumber, packageNumber: selectedPackageNumber})}
                          showPreview
                          onSelect={file => setPackageImage(current => ({...current, file}))}
                        />
                      </>

                    )}
                  </>

                )}

              </section>


              {/* ===========================================
                  PACKAGE FIELDS
              =========================================== */}

              <div className="add-set-field-grid">

                <label className="admin-form-field">

                  <span>
                    {isTurkish
                      ? "Paket Numarası"
                      : "Package Number"}
                  </span>


                  <input
                    type="text"
                    inputMode="numeric"
                    placeholder="04"
                    disabled={saving}
                    value={
                      selectedPackageNumber
                    }
                    onChange={
                      handlePackageNumberChange
                    }
                  />

                </label>


                <label className="admin-form-field">

                  <span>
                    {isTurkish
                      ? "Paket Türü"
                      : "Package Type"}
                  </span>


                  <select
                    disabled={saving}
                    value={
                      packageType
                    }
                    onChange={
                      handlePackageTypeChange
                    }
                  >

                    <option
                      value={
                        PACKAGE_TYPES.FIXED
                      }
                    >
                      {isTurkish
                        ? "Sabit İçerik"
                        : "Fixed Contents"}
                    </option>


                    <option
                      value={
                        PACKAGE_TYPES.VARIANT
                      }
                    >
                      {isTurkish
                        ? "Varyantlı / Blind İçerik"
                        : "Variant / Blind Contents"}
                    </option>

                  </select>

                </label>


                <label className="admin-form-field">

                  <span>
                    {isTurkish
                      ? "İngilizce Paket Adı"
                      : "English Package Name"}
                  </span>


                  <input
                    type="text"
                    value={
                      englishName
                    }
                    onChange={
                      (
                        event
                      ) =>
                        setEnglishName(
                          event.target.value
                        )
                    }
                  />

                </label>


                <label className="admin-form-field">

                  <span>
                    {isTurkish
                      ? "Kutuda Yazan Resmi Paket İsmi"
                      : "Official Package Name on Box"}
                  </span>


                  <input
                    type="text"
                    value={
                      japaneseName
                    }
                    onChange={
                      (
                        event
                      ) =>
                        setJapaneseName(
                          event.target.value
                        )
                    }
                    placeholder={
                      isTurkish
                        ? "Kutuda yazdığı şekliyle gir"
                        : "Enter exactly as written on the box"
                    }
                  />


                  <small>
                    {isTurkish
                      ? "Japonca, İngilizce veya Latin harfli Japonca olabilir."
                      : "It may be Japanese, English or romanized Japanese."}
                  </small>

                </label>

              </div>


              {/* ===========================================
                  FIXED PACKAGE
              =========================================== */}

              {packageType ===
              PACKAGE_TYPES.FIXED ? (

                <FigureSelector
                  figures={
                    figures
                  }
                  selectedIds={
                    selectedFigureIds
                  }
                  onToggle={
                    toggleFixedFigure
                  }
                />

              ) : (

                /* =========================================
                   VARIANT PACKAGE
                ========================================= */

                <section className="package-variants-section">

                  <div className="package-figure-toolbar">

                    <div>

                      <span className="package-section-label">
                        {isTurkish
                          ? "Paket Varyantları"
                          : "Package Variants"}
                      </span>


                      <p>
                        {isTurkish
                          ? "Bu paketten çıkabilecek farklı içerikleri tanımla."
                          : "Define the different contents that can appear in this package."}
                      </p>

                    </div>


                    <button
                      type="button"
                      className="admin-secondary-button"
                      disabled={saving}
                      onClick={
                        addVariant
                      }
                    >
                      +{" "}
                      {isTurkish
                        ? "Varyant Ekle"
                        : "Add Variant"}
                    </button>

                  </div>


                  {variants.map(
                    (
                      variant,
                      variantIndex
                    ) => (

                      <article
                        key={
                          variant.id
                        }
                        className="package-variant-card"
                      >

                        <div className="package-variant-heading">

                          <h3>
                            {isTurkish
                              ? "Varyant"
                              : "Variant"}{" "}
                            {variant.id}
                          </h3>


                          {variants.length >
                            2 && (

                            <button
                              type="button"
                              className="rerelease-remove-button"
                              disabled={saving}
                              onClick={
                                () =>
                                  removeVariant(
                                    variantIndex
                                  )
                              }
                            >
                              ×
                            </button>

                          )}

                        </div>


                        <div className="add-set-field-grid">

                          <label className="admin-form-field">

                            <span>
                              {isTurkish
                                ? "İngilizce Varyant Adı"
                                : "English Variant Name"}
                            </span>


                            <input
                              type="text"
                              value={
                                variant.englishName
                              }
                              onChange={
                                (
                                  event
                                ) =>
                                  updateVariantField(
                                    variantIndex,
                                    "englishName",
                                    event.target.value
                                  )
                              }
                            />

                          </label>


                          <label className="admin-form-field">

                            <span>
                              {isTurkish
                                ? "Kutuda Yazan Resmi Varyant İsmi"
                                : "Official Variant Name on Box"}
                            </span>


                            <input
                              type="text"
                              value={
                                variant.japaneseName
                              }
                              onChange={
                                (
                                  event
                                ) =>
                                  updateVariantField(
                                    variantIndex,
                                    "japaneseName",
                                    event.target.value
                                  )
                              }
                            />

                          </label>

                        </div>


                        <FigureSelector
                          figures={
                            figures
                          }
                          selectedIds={
                            variant.figureIds
                          }
                          onToggle={
                            (
                              figureId
                            ) =>
                              toggleVariantFigure(
                                variantIndex,
                                figureId
                              )
                          }
                        />

                      </article>

                    )
                  )}

                </section>

              )}


              {/* ===========================================
                  ACTIONS
              =========================================== */}

              <div className="add-set-actions">

                <button
                  type="submit"
                  className="admin-primary-button"
                  disabled={
                    saving
                  }
                >
                  {saving
                    ? (
                        isTurkish
                          ? "Kaydediliyor..."
                          : "Saving..."
                      )
                    : (
                        isTurkish
                          ? "Paketi Kaydet"
                          : "Save Package"
                      )}
                </button>


                <button
                  type="button"
                  className="admin-secondary-button"
                  onClick={
                    resetPackageForm
                  }
                  disabled={
                    saving
                  }
                >
                  {isTurkish
                    ? "Yeni Paket"
                    : "New Package"}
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


/* =========================================================
   FIGURE SELECTOR
========================================================= */

function FigureSelector({
  figures,
  selectedIds,
  onToggle,
}) {
  return (
    <div className="package-figure-grid">

      {figures.map(
        (
          figure
        ) => {
          const checked =
            selectedIds.includes(
              figure.id
            );


          return (
            <label
              key={
                figure.id
              }
              className={
                checked
                  ? "package-figure-option package-figure-option-selected"
                  : "package-figure-option"
              }
            >

              <input
                type="checkbox"
                checked={
                  checked
                }
                onChange={
                  () =>
                    onToggle(
                      figure.id
                    )
                }
              />


              <div className="package-figure-image">

                {figure.imagePath ? (

                  <img
                    src={
                      figure.imagePath
                    }
                    alt={
                      figure.englishName
                    }
                  />

                ) : (

                  <span>
                    ⚡
                  </span>

                )}

              </div>


              <div className="package-figure-copy">

                <span>
                  {figure.id}
                </span>


                <strong>
                  {figure.englishName}
                </strong>


                <small>
                  {figure.japaneseProductName}
                </small>

              </div>


              <span className="package-checkbox-indicator">

                {checked
                  ? "✓"
                  : ""}

              </span>

            </label>
          );
        }
      )}

    </div>
  );
}


/* =========================================================
   TOGGLE ID
========================================================= */

function toggleId(
  ids,
  id
) {
  if (
    ids.includes(
      id
    )
  ) {
    return ids.filter(
      (
        currentId
      ) =>
        currentId !==
        id
    );
  }


  return [
    ...ids,
    id,
  ];
}


/* =========================================================
   ERROR MESSAGE
========================================================= */

function getPackageErrorMessage(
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
        "Bir set seç.",

      en:
        "Select a set.",
    },

    PACKAGE_NUMBER_REQUIRED: {
      tr:
        "Paket numarasını gir.",

      en:
        "Enter the package number.",
    },

    ENGLISH_NAME_REQUIRED: {
      tr:
        "İngilizce paket adını gir.",

      en:
        "Enter the English package name.",
    },

    JAPANESE_NAME_REQUIRED: {
      tr:
        "Kutuda yazan resmi paket ismini gir.",

      en:
        "Enter the official package name shown on the box.",
    },

    INVALID_PACKAGE_TYPE: {
      tr:
        "Geçersiz paket türü.",

      en:
        "Invalid package type.",
    },

    FIGURE_IDS_REQUIRED: {
      tr:
        "Pakete en az bir figür ekle.",

      en:
        "Add at least one figure to the package.",
    },

    VARIANTS_REQUIRED: {
      tr:
        "Varyantlı pakette en az iki varyant olmalı.",

      en:
        "A variant package must contain at least two variants.",
    },

    VARIANT_NAME_REQUIRED: {
      tr:
        "Her varyantın İngilizce adını ve resmi varyant ismini gir.",

      en:
        "Enter the English name and official variant name for every variant.",
    },

    VARIANT_FIGURES_REQUIRED: {
      tr:
        "Her varyanta en az bir figür ekle.",

      en:
        "Add at least one figure to every variant.",
    },
  };


  const message =
    messages[
      code
    ];


  if (message) {
    return isTurkish
      ? message.tr
      : message.en;
  }


  return (
    error?.message ||
    (
      isTurkish
        ? "Paket kaydedilemedi."
        : "The package could not be saved."
    )
  );
}


export default PackageManager;
