import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  Link,
  useNavigate,
  useParams,
} from "react-router-dom";

import {
  useAuth,
} from "../context/AuthContext";

import {
  useLanguage,
} from "../context/LanguageContext";

import PackagePreview from "../components/PackagePreview";

import useCollection from "../hooks/useCollection";

import {
  setFigureOwned,
  setFigureQuantity,
  setPackageOwned,
  setPackageQuantity,
  setSetOwned,
  setSetQuantity,
} from "../services/collectionService";

import {
  FIGURE_KINDS,
  getFiguresBySet,
} from "../services/figureService";

import {
  getPackagesBySet,
  PACKAGE_TYPES,
} from "../services/packageService";

import {
  getSetByNumber,
  RELEASE_STATUSES,
  SET_EDITIONS,
} from "../services/setService";

import {
  normalizeSetNumber,
} from "../services/progressService";

function SetDetails() {
  const {
    setNumber,
  } = useParams();


  const navigate =
    useNavigate();


  const {
    user,
  } = useAuth();

  const {
    language,
  } = useLanguage();

  const {
    ownedFigures,
    ownedSetIds,
    ownedPackageIds,
    figureQuantities,
    setQuantities,
    packageQuantities,
    collectionLoading,
    collectionError,
  } = useCollection(
    user?.uid
  );

  const [
    setData,
    setSetData,
  ] = useState(null);

  const [
    figures,
    setFigures,
  ] = useState([]);

  const [
    packages,
    setPackages,
  ] = useState([]);

  const [
    loading,
    setLoading,
  ] = useState(true);

  const [
    error,
    setError,
  ] = useState("");

  const [
    savingSet,
    setSavingSet,
  ] = useState(false);

  const [
    savingFigureId,
    setSavingFigureId,
  ] = useState("");

  const [
    savingPackageId,
    setSavingPackageId,
  ] = useState("");

  const isTurkish =
    language === "tr";

  useEffect(() => {
    let cancelled =
      false;

    async function loadSetDetails() {
      setLoading(true);
      setError("");

      try {
        const [
          nextSet,
          nextFigures,
          nextPackages,
        ] =
          await Promise.all([
            getSetByNumber(
              setNumber
            ),

            getFiguresBySet(
              setNumber
            ),

            getPackagesBySet(
              setNumber
            ),
          ]);

        if (cancelled) {
          return;
        }

        if (!nextSet) {
          setError(
            isTurkish
              ? "Set bulunamadı."
              : "Set not found."
          );

          return;
        }

        setSetData(
          nextSet
        );

        setFigures(
          Array.isArray(
            nextFigures
          )
            ? nextFigures
            : []
        );

        setPackages(
  (
    Array.isArray(
      nextPackages
    )
      ? nextPackages
      : []
  ).map(
    (packageData) => ({
      ...packageData,

      setNumber:
        String(
          nextSet?.setNumber ||
          setNumber ||
          ""
        ).trim(),
    })
  )
);
      } catch (loadError) {
        console.error(
          "Set details could not be loaded:",
          loadError
        );

        if (!cancelled) {
          setError(
            loadError?.message ||
              (
                isTurkish
                  ? "Set yüklenemedi."
                  : "The set could not be loaded."
              )
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadSetDetails();

    return () => {
      cancelled =
        true;
    };
  }, [
    setNumber,
    isTurkish,
  ]);

  const normalizedSetNumber =
    normalizeSetNumber(
      setData?.setNumber ||
      setData?.id ||
      setNumber
    );

  const releaseStatus =
    setData?.releaseStatus ||
    RELEASE_STATUSES.RELEASED;

  const ownershipLocked =
    releaseStatus ===
      RELEASE_STATUSES.UPCOMING ||
    releaseStatus ===
      RELEASE_STATUSES.CANCELLED;

  const ownedSetIdSet =
    useMemo(
      () =>
        new Set(
          ownedSetIds || []
        ),
      [
        ownedSetIds,
      ]
    );

  const ownedPackageIdSet =
    useMemo(
      () =>
        new Set(
          ownedPackageIds || []
        ),
      [
        ownedPackageIds,
      ]
    );

  const storedSetQuantity =
    Number(
      setQuantities?.[
        normalizedSetNumber
      ] || 0
    );

  const setOwned =
    ownedSetIdSet.has(
      normalizedSetNumber
    ) ||
    storedSetQuantity > 0;

  /*
   * Legacy collection records may contain an owned set ID without
   * an explicit quantity. Treat those records as one copy so the
   * quantity control never disappears for an already-owned set.
   */
  const setQuantity =
    setOwned
      ? Math.max(
          1,
          storedSetQuantity
        )
      : 0;

  const packageOwnedFigureIds =
    useMemo(() => {
      const result =
        new Set();

      packages.forEach(
        (packageData) => {
          const packageNumber =
            normalizePackageNumber(
              packageData.packageNumber ||
              packageData.id
            );

          if (!packageNumber) {
            return;
          }

          if (
            packageData.packageType ===
            PACKAGE_TYPES.VARIANT
          ) {
            const variants =
              Array.isArray(
                packageData.variants
              )
                ? packageData.variants
                : [];

            variants.forEach(
              (variant) => {
                const variantId =
                  String(
                    variant.id || ""
                  )
                    .trim()
                    .toUpperCase();

                const ownershipId =
                  createVariantPackageOwnershipId(
                    normalizedSetNumber,
                    packageNumber,
                    variantId
                  );

                if (
                  !ownedPackageIdSet.has(
                    ownershipId
                  )
                ) {
                  return;
                }

                const figureIds =
                  Array.isArray(
                    variant.figureIds
                  )
                    ? variant.figureIds
                    : [];

                figureIds.forEach(
                  (figureId) => {
                    result.add(
                      figureId
                    );
                  }
                );
              }
            );

            return;
          }

          const ownershipId =
            createFixedPackageOwnershipId(
              normalizedSetNumber,
              packageNumber
            );

          if (
            !ownedPackageIdSet.has(
              ownershipId
            )
          ) {
            return;
          }

          const figureIds =
            Array.isArray(
              packageData.figureIds
            )
              ? packageData.figureIds
              : [];

          figureIds.forEach(
            (figureId) => {
              result.add(
                figureId
              );
            }
          );
        }
      );

      return result;
    }, [
      packages,
      normalizedSetNumber,
      ownedPackageIdSet,
    ]);

  const packageFigureQuantities =
    useMemo(() => {
      const result =
        {};


      packages.forEach(
        (packageData) => {
          const packageNumber =
            normalizePackageNumber(
              packageData.packageNumber ||
              packageData.id
            );


          if (!packageNumber) {
            return;
          }


          if (
            packageData.packageType ===
            PACKAGE_TYPES.VARIANT
          ) {
            const variants =
              Array.isArray(
                packageData.variants
              )
                ? packageData.variants
                : [];


            variants.forEach(
              (variant) => {
                const variantId =
                  String(
                    variant.id || ""
                  )
                    .trim()
                    .toUpperCase();


                const ownershipId =
                  createVariantPackageOwnershipId(
                    normalizedSetNumber,
                    packageNumber,
                    variantId
                  );


                const quantity =
                  Number(
                    packageQuantities?.[
                      ownershipId
                    ] || 0
                  );


                if (
                  quantity <= 0
                ) {
                  return;
                }


                const figureIds =
                  Array.isArray(
                    variant.figureIds
                  )
                    ? variant.figureIds
                    : [];


                figureIds.forEach(
                  (figureId) => {
                    result[
                      figureId
                    ] =
                      Number(
                        result[
                          figureId
                        ] || 0
                      ) +
                      quantity;
                  }
                );
              }
            );


            return;
          }


          const ownershipId =
            createFixedPackageOwnershipId(
              normalizedSetNumber,
              packageNumber
            );


          const quantity =
            Number(
              packageQuantities?.[
                ownershipId
              ] || 0
            );


          if (
            quantity <= 0
          ) {
            return;
          }


          const figureIds =
            Array.isArray(
              packageData.figureIds
            )
              ? packageData.figureIds
              : [];


          figureIds.forEach(
            (figureId) => {
              result[
                figureId
              ] =
                Number(
                  result[
                    figureId
                  ] || 0
                ) +
                quantity;
            }
          );
        }
      );


      return result;
    }, [
      packages,
      normalizedSetNumber,
      packageQuantities,
    ]);


  const effectiveOwnedFigureIds =
    useMemo(() => {
      const result =
        new Set();

      figures.forEach(
        (figure) => {
          if (
            setOwned ||
            ownedFigures[
              figure.id
            ] === true ||
            packageOwnedFigureIds.has(
              figure.id
            )
          ) {
            result.add(
              figure.id
            );
          }
        }
      );

      return result;
    }, [
      figures,
      setOwned,
      ownedFigures,
      packageOwnedFigureIds,
    ]);

  const ownedCount =
    effectiveOwnedFigureIds.size;

  const completionPercentage =
    figures.length > 0
      ? Math.round(
          (
            ownedCount /
            figures.length
          ) * 100
        )
      : 0;

  const edition =
    getEditionPresentation(
      setData?.edition,
      isTurkish
    );

  const releasePresentation =
    getReleasePresentation(
      releaseStatus,
      isTurkish
    );

  const rereleaseDates =
    normalizeRereleaseDates(
      setData?.rereleaseDates
    );

  async function handleToggleSetOwned() {
    if (
      !user?.uid ||
      !normalizedSetNumber ||
      savingSet ||
      ownershipLocked
    ) {
      return;
    }

    setSavingSet(true);

    try {
      await setSetOwned({
        userId:
          user.uid,

        setNumber:
          normalizedSetNumber,

        owned:
          !setOwned,
      });
    } catch (saveError) {
      console.error(
        "Set ownership could not be saved:",
        saveError
      );

      window.alert(
        isTurkish
          ? "Set koleksiyon durumu kaydedilemedi."
          : "Set collection status could not be saved."
      );
    } finally {
      setSavingSet(false);
    }
  }

  async function handleSetQuantityChange(
    nextQuantity
  ) {
    if (
      !user?.uid ||
      !normalizedSetNumber ||
      savingSet ||
      ownershipLocked
    ) {
      return;
    }

    setSavingSet(true);

    try {
      await setSetQuantity({
        userId:
          user.uid,

        setNumber:
          normalizedSetNumber,

        quantity:
          Math.max(
            0,
            nextQuantity
          ),
      });
    } catch (saveError) {
      console.error(
        "Set quantity could not be saved:",
        saveError
      );

      window.alert(
        isTurkish
          ? "Set adedi kaydedilemedi."
          : "Set quantity could not be saved."
      );
    } finally {
      setSavingSet(false);
    }
  }

  async function handleFigureQuantityChange(
    figure,
    nextQuantity
  ) {
    if (
      !user?.uid ||
      !figure?.id ||
      savingFigureId ||
      ownershipLocked
    ) {
      return;
    }

    setSavingFigureId(
      figure.id
    );

    try {
      await setFigureQuantity({
        userId:
          user.uid,

        figureId:
          figure.id,

        quantity:
          Math.max(
            0,
            nextQuantity
          ),
      });
    } catch (saveError) {
      console.error(
        "Figure quantity could not be saved:",
        saveError
      );

      window.alert(
        isTurkish
          ? "Figür adedi kaydedilemedi."
          : "Figure quantity could not be saved."
      );
    } finally {
      setSavingFigureId("");
    }
  }

  async function handlePackageQuantityChange({
    packageData,
    variantId = "",
    nextQuantity,
  }) {
    if (
      !user?.uid ||
      !packageData ||
      savingPackageId ||
      ownershipLocked
    ) {
      return;
    }

    const packageNumber =
      normalizePackageNumber(
        packageData.packageNumber ||
        packageData.id
      );

    if (!packageNumber) {
      return;
    }

    const ownershipId =
      variantId
        ? createVariantPackageOwnershipId(
            normalizedSetNumber,
            packageNumber,
            variantId
          )
        : createFixedPackageOwnershipId(
            normalizedSetNumber,
            packageNumber
          );

    if (!ownershipId) {
      return;
    }

    setSavingPackageId(
      ownershipId
    );

    try {
      await setPackageQuantity({
        userId:
          user.uid,

        packageId:
          ownershipId,

        quantity:
          Math.max(
            0,
            nextQuantity
          ),
      });
    } catch (saveError) {
      console.error(
        "Package quantity could not be saved:",
        saveError
      );

      window.alert(
        isTurkish
          ? "Paket adedi kaydedilemedi."
          : "Package quantity could not be saved."
      );
    } finally {
      setSavingPackageId("");
    }
  }

  async function handleToggleFigureOwned(
    figure
  ) {
    if (
      !user?.uid ||
      !figure?.id ||
      savingFigureId ||
      setOwned ||
      packageOwnedFigureIds.has(
        figure.id
      ) ||
      ownershipLocked
    ) {
      return;
    }

    const currentlyOwned =
      ownedFigures[
        figure.id
      ] === true;

    setSavingFigureId(
      figure.id
    );

    try {
      await setFigureOwned({
        userId:
          user.uid,

        figureId:
          figure.id,

        owned:
          !currentlyOwned,
      });
    } catch (saveError) {
      console.error(
        "Figure ownership could not be saved:",
        saveError
      );

      window.alert(
        isTurkish
          ? "Figür koleksiyon durumu kaydedilemedi."
          : "Figure collection status could not be saved."
      );
    } finally {
      setSavingFigureId("");
    }
  }

  async function handleTogglePackage({
    packageData,
    variantId = "",
  }) {
    if (
      !user?.uid ||
      !packageData ||
      savingPackageId ||
      setOwned ||
      ownershipLocked
    ) {
      return;
    }

    const packageNumber =
      normalizePackageNumber(
        packageData.packageNumber ||
        packageData.id
      );

    if (!packageNumber) {
      return;
    }

    const ownershipId =
      variantId
        ? createVariantPackageOwnershipId(
            normalizedSetNumber,
            packageNumber,
            variantId
          )
        : createFixedPackageOwnershipId(
            normalizedSetNumber,
            packageNumber
          );

    if (!ownershipId) {
      return;
    }

    const currentlyOwned =
      ownedPackageIdSet.has(
        ownershipId
      );

    setSavingPackageId(
      ownershipId
    );

    try {
      await setPackageOwned({
        userId:
          user.uid,

        packageId:
          ownershipId,

        owned:
          !currentlyOwned,
      });
    } catch (saveError) {
      console.error(
        "Package ownership could not be saved:",
        saveError
      );

      window.alert(
        isTurkish
          ? "Paket koleksiyon durumu kaydedilemedi."
          : "Package collection status could not be saved."
      );
    } finally {
      setSavingPackageId("");
    }
  }

  if (
    loading ||
    collectionLoading
  ) {
    return (
      <section className="catalogue-status-card">
        {isTurkish
          ? "Set yükleniyor..."
          : "Loading set..."}
      </section>
    );
  }

  if (
    error ||
    collectionError
  ) {
    return (
      <section className="catalogue-status-card catalogue-error-card">
        {error ||
          collectionError}
      </section>
    );
  }

  if (!setData) {
    return (
      <section className="catalogue-status-card catalogue-error-card">
        {isTurkish
          ? "Set bilgisi bulunamadı."
          : "Set information could not be found."}
      </section>
    );
  }

  return (
    <section className="set-details-page">
      <button
        type="button"
        className="set-details-back-button"
        onClick={
          () => {
            const routerHistoryIndex =
              window.history.state
                ?.idx;


            if (
              typeof routerHistoryIndex ===
                "number" &&
              routerHistoryIndex > 0
            ) {
              navigate(
                -1
              );

              return;
            }


            navigate(
              setData?.regionId
                ? `/regions/${setData.regionId}`
                : "/regions"
            );
          }
        }
      >
        {isTurkish
          ? "Geri"
          : "Back"}
      </button>

      <header className="set-details-hero">
        <div className="set-details-image-frame">
          {setData.boxImagePath ? (
            <img
              src={
                setData.boxImagePath
              }
              alt={
                setData.englishName ||
                "Scale World set"
              }
            />
          ) : (
            <span>
              No Image
            </span>
          )}
        </div>

        <div className="set-details-copy">
          <div className="set-details-label-row">
            <p className="section-eyebrow">
              {isTurkish
                ? "SCALE WORLD SETİ"
                : "SCALE WORLD SET"}
            </p>

            <span
              className={`set-edition-badge ${edition.className}`}
            >
              {edition.label}
            </span>
          </div>

          <div className="set-details-label-row">
            <span className="set-details-number">
              #{normalizedSetNumber}
            </span>

            <span
              className={`set-release-status set-release-status-${releaseStatus}`}
            >
              {releasePresentation}
            </span>
          </div>

          <h1>
            {setData.englishName}
          </h1>

          <p className="set-details-japanese">
            {
              setData
                .japaneseProductName
            }
          </p>

          <div className="set-details-meta">
            <span>
              {isTurkish
                ? "Bölge:"
                : "Region:"}{" "}
              {formatRegionName(
                setData.regionId
              )}
            </span>

            <span>
              {releaseStatus ===
              RELEASE_STATUSES.UPCOMING
                ? isTurkish
                  ? "Planlanan:"
                  : "Planned:"
                : isTurkish
                  ? "Çıkış:"
                  : "Release:"}{" "}
              {formatReleaseDate(
                setData.releaseDate,
                language
              )}
            </span>

            <span>
              {figures.length}{" "}
              {isTurkish
                ? "figür"
                : "figures"}
            </span>

            <span>
              {packages.length}{" "}
              {isTurkish
                ? "paket"
                : "packages"}
            </span>
          </div>

          {rereleaseDates.length >
            0 && (
            <section className="set-rerelease-section">
              <span className="set-rerelease-title">
                {isTurkish
                  ? "Tekrar Üretim"
                  : "Reissues"}
              </span>

              <div className="set-rerelease-list">
                {rereleaseDates.map(
                  (date) => (
                    <span
                      key={date}
                    >
                      {formatReleaseDate(
                        date,
                        language
                      )}
                    </span>
                  )
                )}
              </div>
            </section>
          )}

          {user && (
            <div className="set-ownership-section">
              <button
                type="button"
                className={
                  setOwned
                    ? "figure-owned-button figure-owned-button-active"
                    : "figure-owned-button"
                }
                onClick={
                  handleToggleSetOwned
                }
                disabled={
                  savingSet ||
                  ownershipLocked
                }
                aria-pressed={
                  setOwned
                }
              >
                {savingSet
                  ? isTurkish
                    ? "Kaydediliyor..."
                    : "Saving..."
                  : ownershipLocked
                    ? releaseStatus ===
                      RELEASE_STATUSES.CANCELLED
                      ? isTurkish
                        ? "İptal Edildi"
                        : "Cancelled"
                      : isTurkish
                        ? "Henüz Çıkmadı"
                        : "Not Released Yet"
                    : setOwned
                      ? isTurkish
                        ? "✓ Koleksiyonumda"
                        : "✓ In Collection"
                      : isTurkish
                        ? "Seti Koleksiyonuma Ekle"
                        : "Add Set to Collection"}
              </button>

              {!ownershipLocked && (
                <QuantityControl
                  quantity={
                    setQuantity
                  }
                  saving={
                    savingSet
                  }
                  isTurkish={
                    isTurkish
                  }
                  onDecrease={() =>
                    handleSetQuantityChange(
                      setQuantity - 1
                    )
                  }
                  onIncrease={() =>
                    handleSetQuantityChange(
                      setQuantity + 1
                    )
                  }
                />
              )}

              {!ownershipLocked && (
                <small>
                  {setOwned
                    ? isTurkish
                      ? "Setin tamamı koleksiyonunda olduğu için içindeki tüm paketler ve figürler toplanmış sayılır."
                      : "Because the complete set is in your collection, all packages and figures inside it count as collected."
                    : isTurkish
                      ? "Setin tamamı koleksiyonunda değilse paketleri veya figürleri aşağıdan ayrı ayrı ekleyebilirsin."
                      : "If the complete set is not in your collection, you can add packages or individual figures below."}
                </small>
              )}
            </div>
          )}
        </div>

        <div className="set-details-progress-card">
          <strong>
            {completionPercentage}%
          </strong>

          <span>
            {ownedCount}/
            {figures.length}
          </span>

          <small>
            {isTurkish
              ? "toplandı"
              : "collected"}
          </small>
        </div>
      </header>

      <div className="set-details-progress-track">
        <div
          style={{
            width:
              `${completionPercentage}%`,
          }}
        />
      </div>

      {packages.length > 0 && (
        <>
      <section className="set-packages-section">
        <div className="section-heading-row">
          <div>
            <p className="section-eyebrow">
              {isTurkish
                ? "FİZİKSEL PAKETLER"
                : "PHYSICAL PACKAGES"}
            </p>

            <h2>
              {isTurkish
                ? "Paketler"
                : "Packages"}
            </h2>

            <p>
              {packages.length > 0
                ? setOwned
                  ? isTurkish
                    ? "Setin tamamı koleksiyonunda olduğu için tüm paketler toplanmış sayılır."
                    : "All packages count as collected because the complete set is in your collection."
                  : isTurkish
                    ? "Koleksiyonundaki paketleri ayrı ayrı işaretleyebilirsin."
                    : "You can add the packages in your collection individually."
                : isTurkish
                  ? "Bu set için kayıtlı fiziksel paket bulunmuyor."
                  : "No physical packages are registered for this set."}
            </p>
          </div>

          <span className="section-count">
            {packages.length}
          </span>
        </div>

        {packages.length === 0 ? (
          <div className="catalogue-status-card">
            {isTurkish
              ? "Bu sette paket kaydı yok."
              : "No package records exist for this set."}
          </div>
        ) : (
          <div className="set-packages-grid">
            {packages.map(
              (packageData) => (
                <PackageOwnershipCard
                  key={
                    packageData.id
                  }
                  packageData={
                    packageData
                  }
                  setNumber={
                    normalizedSetNumber
                  }
                  setOwned={
                    setOwned
                  }
                  setQuantity={
                    setQuantity
                  }
                  ownedPackageIdSet={
                    ownedPackageIdSet
                  }
                  packageQuantities={
                    packageQuantities
                  }
                  savingPackageId={
                    savingPackageId
                  }
                  ownershipLocked={
                    ownershipLocked
                  }
                  isTurkish={
                    isTurkish
                  }
                  onToggle={
                    handleTogglePackage
                  }
                  onQuantityChange={
                    handlePackageQuantityChange
                  }
                />
              )
            )}
          </div>
        )}
      </section>
        </>
      )}

      <section className="set-figures-section">
        <div className="section-heading-row">
          <div>
            <p className="section-eyebrow">
              {isTurkish
                ? "SET İÇERİĞİ"
                : "SET CONTENT"}
            </p>

            <h2>
              {isTurkish
                ? "Figürler"
                : "Figures"}
            </h2>

            <p>
              {ownershipLocked
                ? isTurkish
                  ? "Bu ürün henüz koleksiyona eklenemez."
                  : "This product cannot be added to a collection yet."
                : isTurkish
                  ? "Set, paket veya tekil figür seçimine göre koleksiyon ilerlemesi otomatik hesaplanır."
                  : "Collection progress is calculated automatically from set, package and individual figure selections."}
            </p>
          </div>

          <span className="section-count">
            {figures.length}
          </span>
        </div>

        {figures.length === 0 ? (
          <div className="catalogue-status-card">
            {isTurkish
              ? "Bu sete henüz figür eklenmedi."
              : "No figures have been added to this set yet."}
          </div>
        ) : (
          <div className="set-figures-grid">
            {figures.map(
              (figure) => {
                const directlyOwned =
                  ownedFigures[
                    figure.id
                  ] === true;

                const directQuantity =
                  Number(
                    figureQuantities?.[
                      figure.id
                    ] || 0
                  );

                const inheritedQuantity =
                  Number(
                    setQuantity ||
                    0
                  ) +
                  Number(
                    packageFigureQuantities?.[
                      figure.id
                    ] || 0
                  );

                const totalQuantity =
                  inheritedQuantity +
                  directQuantity;

                const ownedViaPackage =
                  packageOwnedFigureIds.has(
                    figure.id
                  );

                const owned =
                  setOwned ||
                  directlyOwned ||
                  ownedViaPackage;

                const saving =
                  savingFigureId ===
                  figure.id;

                const isPokemon =
                  figure.figureKind ===
                    FIGURE_KINDS.POKEMON ||
                  !figure.figureKind;

                let ownershipLabel =
                  isTurkish
                    ? "Koleksiyonuma Ekle"
                    : "Add to Collection";

                if (setOwned) {
                  ownershipLabel =
                    isTurkish
                      ? "✓ Set ile Koleksiyonumda"
                      : "✓ In Collection via Set";
                } else if (
                  ownedViaPackage
                ) {
                  ownershipLabel =
                    isTurkish
                      ? "✓ Paket ile Koleksiyonumda"
                      : "✓ In Collection via Package";
                } else if (
                  directlyOwned
                ) {
                  ownershipLabel =
                    isTurkish
                      ? "✓ Koleksiyonumda"
                      : "✓ In Collection";
                }

                return (
                  <article
                    key={
                      figure.id
                    }
                    className={
                      owned
                        ? "set-figure-card set-figure-card-owned"
                        : "set-figure-card"
                    }
                  >
                    <div className="set-figure-top-row">
                      <span className="set-figure-number">
                        {figure.id}
                      </span>

                      <span className="figure-kind-badge">
                        {formatFigureKind(
                          figure.figureKind,
                          isTurkish
                        )}
                      </span>
                    </div>

                    <div className="set-figure-placeholder">
                      {figure.imagePath ? (
                        <AdminAlignedFigureImage
                          figure={figure}
                        />
                      ) : (
                        <span>
                          No Image
                        </span>
                      )}
                    </div>

                    <div className="set-figure-copy">
                      <h3>
                        {
                          figure
                            .englishName
                        }
                      </h3>

                      <p>
                        {
                          figure
                            .japaneseProductName
                        }
                      </p>
                    </div>

                    {isPokemon ? (
                      <FigurePokemonDetails
                        figure={
                          figure
                        }
                        isTurkish={
                          isTurkish
                        }
                      />
                    ) : (
                      <FigureKindDetails
                        figure={
                          figure
                        }
                        isTurkish={
                          isTurkish
                        }
                      />
                    )}

                    <button
                      type="button"
                      className={
                        owned
                          ? "figure-owned-button figure-owned-button-active"
                          : "figure-owned-button"
                      }
                      onClick={() =>
                        handleToggleFigureOwned(
                          figure
                        )
                      }
                      disabled={
                        saving ||
                        setOwned ||
                        ownedViaPackage ||
                        ownershipLocked
                      }
                      aria-pressed={
                        owned
                      }
                    >
                      {saving
                        ? isTurkish
                          ? "Kaydediliyor..."
                          : "Saving..."
                        : ownershipLabel}
                    </button>

                    {!ownershipLocked && (
                      <QuantityControl
                        quantity={
                          totalQuantity
                        }
                        minQuantity={
                          inheritedQuantity
                        }
                        saving={
                          saving
                        }
                        isTurkish={
                          isTurkish
                        }
                        onDecrease={() =>
                          handleFigureQuantityChange(
                            figure,
                            Math.max(
                              0,
                              totalQuantity -
                                1 -
                                inheritedQuantity
                            )
                          )
                        }
                        onIncrease={() =>
                          handleFigureQuantityChange(
                            figure,
                            directQuantity + 1
                          )
                        }
                      />
                    )}
                  </article>
                );
              }
            )}
          </div>
        )}
      </section>
    </section>
  );
}

function PackageOwnershipCard({
  packageData,
  setNumber,
  setOwned,
  setQuantity,
  ownedPackageIdSet,
  packageQuantities,
  savingPackageId,
  ownershipLocked,
  isTurkish,
  onToggle,
  onQuantityChange,
}) {
  const packageNumber =
    normalizePackageNumber(
      packageData.packageNumber ||
      packageData.id
    );

  const isVariant =
    packageData.packageType ===
    PACKAGE_TYPES.VARIANT;

  if (isVariant) {
    const variants =
      Array.isArray(
        packageData.variants
      )
        ? packageData.variants
        : [];

    return (
      <article className="set-package-card">
        <div className="set-figure-top-row">
          <span className="set-figure-number">
            {setNumber}-
            {packageNumber}
          </span>

          <span className="figure-kind-badge">
            {isTurkish
              ? "Varyantlı Paket"
              : "Variant Package"}
          </span>
        </div>

        <div className="set-figure-copy">
          <h3>
            {
              packageData
                .englishName
            }
          </h3>

          <p>
            {
              packageData
                .japaneseName
            }
          </p>
        </div>

        {variants.length ===
        0 ? (
          <div className="catalogue-status-card">
            {isTurkish
              ? "Bu paket için varyant kaydı yok."
              : "No variants are registered for this package."}
          </div>
        ) : (
          <div className="package-variant-ownership-list">
            {variants.map(
              (variant) => {
                const variantId =
                  String(
                    variant.id ||
                    ""
                  )
                    .trim()
                    .toUpperCase();

                const ownershipId =
                  createVariantPackageOwnershipId(
                    setNumber,
                    packageNumber,
                    variantId
                  );

                const directlyOwned =
                  ownedPackageIdSet.has(
                    ownershipId
                  );

                const directQuantity =
                  Number(
                    packageQuantities?.[
                      ownershipId
                    ] || 0
                  );

                const inheritedQuantity =
                  Number(
                    setQuantity ||
                    0
                  );

                const totalQuantity =
                  inheritedQuantity +
                  directQuantity;

                const owned =
                  setOwned ||
                  directlyOwned;

                const saving =
                  savingPackageId ===
                  ownershipId;

                const figureCount =
                  Array.isArray(
                    variant.figureIds
                  )
                    ? variant.figureIds
                        .length
                    : 0;

                return (
                  <div
                    key={
                      ownershipId
                    }
                    className="package-variant-ownership-row"
                  >
                    <div className="set-package-preview set-package-preview-variant">
                      <PackagePreview
                        packageData={
                          packageData
                        }
                        variant={
                          variant
                        }
                        alt={
                          variant.englishName ||
                          packageData.englishName ||
                          ownershipId
                        }
                      />
                    </div>

                    <div>
                      <strong>
                        {isTurkish
                          ? "Varyant"
                          : "Variant"}{" "}
                        {variantId}
                      </strong>

                      <span>
                        {
                          variant
                            .englishName
                        }
                      </span>

                      <small>
                        {
                          variant
                            .japaneseName
                        }
                      </small>

                      <small>
                        {figureCount}{" "}
                        {isTurkish
                          ? "figür"
                          : "figures"}
                      </small>
                    </div>

                    <button
                      type="button"
                      className={
                        owned
                          ? "figure-owned-button figure-owned-button-active"
                          : "figure-owned-button"
                      }
                      onClick={() =>
                        onToggle({
                          packageData,
                          variantId,
                        })
                      }
                      disabled={
                        saving ||
                        setOwned ||
                        ownershipLocked
                      }
                      aria-pressed={
                        owned
                      }
                    >
                      {saving
                        ? isTurkish
                          ? "Kaydediliyor..."
                          : "Saving..."
                        : setOwned
                          ? isTurkish
                            ? "✓ Set ile Koleksiyonumda"
                            : "✓ In Collection via Set"
                          : directlyOwned
                            ? isTurkish
                              ? "✓ Koleksiyonumda"
                              : "✓ In Collection"
                            : isTurkish
                              ? "Paketi Koleksiyonuma Ekle"
                              : "Add Package to Collection"}
                    </button>

                    {!ownershipLocked && (
                      <QuantityControl
                        quantity={
                          totalQuantity
                        }
                        minQuantity={
                          inheritedQuantity
                        }
                        saving={
                          saving
                        }
                        isTurkish={
                          isTurkish
                        }
                        onDecrease={() =>
                          onQuantityChange({
                            packageData,
                            variantId,
                            nextQuantity:
                              Math.max(
                                0,
                                totalQuantity -
                                  1 -
                                  inheritedQuantity
                              ),
                          })
                        }
                        onIncrease={() =>
                          onQuantityChange({
                            packageData,
                            variantId,
                            nextQuantity:
                              directQuantity + 1,
                          })
                        }
                      />
                    )}
                  </div>
                );
              }
            )}
          </div>
        )}
      </article>
    );
  }

  const ownershipId =
    createFixedPackageOwnershipId(
      setNumber,
      packageNumber
    );

  const directlyOwned =
    ownedPackageIdSet.has(
      ownershipId
    );

  const directQuantity =
    Number(
      packageQuantities?.[
        ownershipId
      ] || 0
    );

  const inheritedQuantity =
    Number(
      setQuantity ||
      0
    );

  const totalQuantity =
    inheritedQuantity +
    directQuantity;

  const owned =
    setOwned ||
    directlyOwned;

  const saving =
    savingPackageId ===
    ownershipId;

  const figureCount =
    Array.isArray(
      packageData.figureIds
    )
      ? packageData.figureIds.length
      : 0;

  return (
    <article
      className={
        owned
          ? "set-package-card set-package-card-owned"
          : "set-package-card"
      }
    >
      <div className="set-figure-top-row">
        <span className="set-figure-number">
          {ownershipId}
        </span>

        <span className="figure-kind-badge">
          {isTurkish
            ? "Sabit Paket"
            : "Fixed Package"}
        </span>
      </div>

      <div className="set-package-preview">
        <PackagePreview
          packageData={
            packageData
          }
          alt={
            packageData.englishName ||
            ownershipId
          }
        />
      </div>

      <div className="set-figure-copy">
        <h3>
          {
            packageData
              .englishName
          }
        </h3>

        <p>
          {
            packageData
              .japaneseName
          }
        </p>
      </div>

      <small>
        {figureCount}{" "}
        {isTurkish
          ? "figür"
          : "figures"}
      </small>

      <button
        type="button"
        className={
          owned
            ? "figure-owned-button figure-owned-button-active"
            : "figure-owned-button"
        }
        onClick={() =>
          onToggle({
            packageData,
          })
        }
        disabled={
          saving ||
          setOwned ||
          ownershipLocked
        }
        aria-pressed={
          owned
        }
      >
        {saving
          ? isTurkish
            ? "Kaydediliyor..."
            : "Saving..."
          : setOwned
            ? isTurkish
              ? "✓ Set ile Koleksiyonumda"
              : "✓ In Collection via Set"
            : directlyOwned
              ? isTurkish
                ? "✓ Koleksiyonumda"
                : "✓ In Collection"
              : isTurkish
                ? "Paketi Koleksiyonuma Ekle"
                : "Add Package to Collection"}
      </button>

      {!ownershipLocked && (
        <QuantityControl
          quantity={
            totalQuantity
          }
          minQuantity={
            inheritedQuantity
          }
          saving={
            saving
          }
          isTurkish={
            isTurkish
          }
          onDecrease={() =>
            onQuantityChange({
              packageData,
              nextQuantity:
                Math.max(
                  0,
                  totalQuantity -
                    1 -
                    inheritedQuantity
                ),
            })
          }
          onIncrease={() =>
            onQuantityChange({
              packageData,
              nextQuantity:
                directQuantity + 1,
            })
          }
        />
      )}
    </article>
  );
}

function QuantityControl({
  quantity,
  minQuantity = 0,
  saving,
  isTurkish,
  onDecrease,
  onIncrease,
}) {
  return (
    <div
      className="collection-quantity-control"
      aria-label={
        isTurkish
          ? "Koleksiyon adedi"
          : "Collection quantity"
      }
    >
      <button
        type="button"
        className="collection-quantity-button"
        onClick={
          onDecrease
        }
        disabled={
          saving ||
          quantity <= minQuantity
        }
        aria-label={
          isTurkish
            ? "Adedi azalt"
            : "Decrease quantity"
        }
      >
        −
      </button>

      <span className="collection-quantity-value">
        ×{quantity}
      </span>

      <button
        type="button"
        className="collection-quantity-button"
        onClick={
          onIncrease
        }
        disabled={
          saving
        }
        aria-label={
          isTurkish
            ? "Adedi artır"
            : "Increase quantity"
        }
      >
        +
      </button>
    </div>
  );
}

function AdminAlignedFigureImage({
  figure,
}) {
  return (
    <div className="set-figure-image-stage">
      <div className="set-figure-image-canvas">
        <img
          src={figure.imagePath}
          alt={
            figure.englishName ||
            "Scale World figure"
          }
          style={{
            transform:
              getImageTransform(
                figure
              ),
            transformOrigin:
              "center center",
          }}
        />
      </div>
    </div>
  );
}


function FigureKindDetails({
  figure,
  isTurkish,
}) {
  const isTrainer =
    figure.figureKind ===
    FIGURE_KINDS.TRAINER;

  const normalizedKind =
    isTrainer
      ? "trainer"
      : "accessory";

  const label =
    isTrainer
      ? isTurkish
        ? "Eğitmen"
        : "Trainer"
      : isTurkish
        ? "Aksesuar"
        : "Accessory";

  return (
    <div className="figure-catalogue-details">
      <div className="figure-dex-and-types">
        <div className="figure-type-list">
          <span
            className={`figure-type-badge figure-type-${normalizedKind}`}
          >
            <img
              src={`/images/types/${normalizedKind}.png`}
              alt=""
              className={`figure-type-icon figure-type-icon-${normalizedKind}`}
            />

            <span>{label}</span>
          </span>
        </div>
      </div>
    </div>
  );
}


function FigurePokemonDetails({
  figure,
  isTurkish,
}) {
  const types =
    Array.isArray(
      figure.types
    )
      ? figure.types.filter(
          Boolean
        )
      : [];

  const hasDexNumber =
    Number.isInteger(
      figure.nationalDexNumber
    );

  const hasHeight =
    typeof figure.heightM ===
    "number";

  const hasWeight =
    typeof figure.weightKg ===
    "number";

  const hasDetails =
    hasDexNumber ||
    types.length > 0 ||
    hasHeight ||
    hasWeight;

  if (!hasDetails) {
    return (
      <div className="figure-catalogue-empty">
        {isTurkish
          ? "Pokémon bilgileri henüz eklenmedi."
          : "Pokémon details have not been added yet."}
      </div>
    );
  }

  return (
    <div className="figure-catalogue-details">
      <div className="figure-dex-and-types">
        {hasDexNumber && (
          <span className="figure-dex-number">
            #
            {String(
              figure.nationalDexNumber
            ).padStart(
              3,
              "0"
            )}
          </span>
        )}

        {types.length > 0 && (
          <div className="figure-type-list">
            {types.map(
              (type) => {
                const normalizedType =
                  String(
                    type || ""
                  )
                    .trim()
                    .toLowerCase();

                const typeIconPath =
                  `/images/types/${normalizedType}.png`;

                return (
                  <span
                    key={type}
                    className={`figure-type-badge figure-type-${normalizedType}`}
                  >
                    <img
                      src={
                        typeIconPath
                      }
                      alt=""
                      className="figure-type-icon"
                    />

                    <span>
                      {formatTypeName(
                        type
                      )}
                    </span>
                  </span>
                );
              }
            )}
          </div>
        )}
      </div>

      {(hasHeight ||
        hasWeight) && (
        <div className="figure-measurements">
          {hasHeight && (
            <span>
              <small>
                {isTurkish
                  ? "Boy"
                  : "Height"}
              </small>

              <strong>
                {formatDecimal(
                  figure.heightM
                )}{" "}
                m
              </strong>
            </span>
          )}

          {hasWeight && (
            <span>
              <small>
                {isTurkish
                  ? "Kilo"
                  : "Weight"}
              </small>

              <strong>
                {formatDecimal(
                  figure.weightKg
                )}{" "}
                kg
              </strong>
            </span>
          )}
        </div>
      )}
    </div>
  );
}

function createFixedPackageOwnershipId(
  setNumber,
  packageNumber
) {
  const normalizedSetNumber =
    String(
      setNumber || ""
    ).trim();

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

function createVariantPackageOwnershipId(
  setNumber,
  packageNumber,
  variantId
) {
  const baseId =
    createFixedPackageOwnershipId(
      setNumber,
      packageNumber
    );

  const normalizedVariantId =
    String(
      variantId || ""
    )
      .trim()
      .toUpperCase();

  if (
    !baseId ||
    !normalizedVariantId
  ) {
    return "";
  }

  return (
    `${baseId}-${normalizedVariantId}`
  );
}

function normalizePackageNumber(
  value
) {
  const numericPart =
    String(
      value || ""
    )
      .replace(
        /\D/g,
        ""
      );

  if (!numericPart) {
    return "";
  }

  return numericPart.padStart(
    2,
    "0"
  );
}

function getReleasePresentation(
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

function getEditionPresentation(
  edition,
  isTurkish
) {
  const normalizedEdition =
    String(
      edition || ""
    )
      .trim()
      .toLowerCase();

  if (
    normalizedEdition ===
    SET_EDITIONS
      .PREMIUM_BANDAI
  ) {
    return {
      label:
        "Premium Bandai Limited Edition",

      className:
        "set-edition-premium-bandai",
    };
  }

  if (
    normalizedEdition ===
    SET_EDITIONS
      .PREMIUM_BANDAI_POKEMON_CENTER
  ) {
    return {
      label:
        "Premium Bandai & Pokémon Center Limited Edition",

      className:
        "set-edition-pokemon-center",
    };
  }

  return {
    label:
      isTurkish
        ? "Standart"
        : "Standard",

    className:
      "set-edition-standard",
  };
}

function formatFigureKind(
  figureKind,
  isTurkish
) {
  if (
    figureKind ===
    FIGURE_KINDS.TRAINER
  ) {
    return isTurkish
      ? "Eğitmen"
      : "Trainer";
  }

  if (
    figureKind ===
    FIGURE_KINDS.ACCESSORY
  ) {
    return isTurkish
      ? "Aksesuar"
      : "Accessory";
  }

  return "Pokémon";
}

function formatTypeName(
  type
) {
  if (
    !type ||
    typeof type !==
      "string"
  ) {
    return "";
  }

  return (
    type
      .charAt(0)
      .toUpperCase() +
    type.slice(1)
  );
}

function formatDecimal(
  value
) {
  if (
    typeof value !==
      "number" ||
    Number.isNaN(value)
  ) {
    return "";
  }

  return new Intl.NumberFormat(
    "en-US",
    {
      maximumFractionDigits: 2,
    }
  ).format(value);
}

function normalizeRereleaseDates(
  value
) {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .filter(
      (date) =>
        typeof date ===
        "string"
    )
    .map(
      (date) =>
        date.trim()
    )
    .filter(Boolean);
}

function formatRegionName(
  regionId
) {
  if (
    !regionId ||
    typeof regionId !==
      "string"
  ) {
    return "";
  }

  return (
    regionId
      .charAt(0)
      .toUpperCase() +
    regionId.slice(1)
  );
}

function getImageTransform(
  item
) {
  const offsetX =
    Number(
      item?.imagePositionX ??
      50
    ) - 50;

  const offsetY =
    Number(
      item?.imagePositionY ??
      50
    ) - 50;

  const scale =
    Number(
      item?.imageScale ??
      1
    ) || 1;

  return (
    `translate(${offsetX}%, ${offsetY}%) scale(${scale})`
  );
}

function formatReleaseDate(
  value,
  language
) {
  if (
    !value ||
    typeof value !==
      "string"
  ) {
    return "";
  }

  const normalizedValue =
    value.trim();

  const match =
    normalizedValue.match(
      /^(\d{4})-(\d{2})$/
    );

  if (!match) {
    return normalizedValue;
  }

  const year =
    Number(
      match[1]
    );

  const month =
    Number(
      match[2]
    );

  if (
    !Number.isInteger(
      year
    ) ||
    !Number.isInteger(
      month
    ) ||
    month < 1 ||
    month > 12
  ) {
    return normalizedValue;
  }

  const date =
    new Date(
      year,
      month - 1,
      1
    );

  if (
    Number.isNaN(
      date.getTime()
    )
  ) {
    return normalizedValue;
  }

  try {
    return new Intl.DateTimeFormat(
      language === "tr"
        ? "tr-TR"
        : "en-US",
      {
        month: "long",
        year: "numeric",
      }
    ).format(date);
  } catch (formatError) {
    console.error(
      "Release date could not be formatted:",
      formatError
    );

    return normalizedValue;
  }
}

export default SetDetails;