import {
  useMemo,
} from "react";

import {
  Link,
  useParams,
} from "react-router-dom";

import {
  useLanguage,
} from "../context/LanguageContext";

import useRegions from "../hooks/useRegions";
import useSets from "../hooks/useSets";

function RegionDetails() {
  const {
    regionId,
  } = useParams();

  const {
    language,
  } = useLanguage();

  const {
    regions,
    regionsLoading,
    regionsError,
  } = useRegions();

  const {
    sets,
    setsLoading,
    setsError,
  } = useSets();

  const isTurkish =
    language === "tr";

  const region =
    useMemo(
      () =>
        regions.find(
          (currentRegion) =>
            currentRegion.id ===
            regionId
        ) || null,
      [
        regions,
        regionId,
      ]
    );

  const regionSets =
    useMemo(
      () =>
        sets
          .filter(
            (set) =>
              set.regionId ===
              regionId
          )
          .sort(
            (
              setA,
              setB
            ) =>
              String(
                setA.setNumber ||
                setA.id ||
                ""
              ).localeCompare(
                String(
                  setB.setNumber ||
                  setB.id ||
                  ""
                )
              )
          ),
      [
        sets,
        regionId,
      ]
    );

  const loading =
    regionsLoading ||
    setsLoading;

  const error =
    regionsError ||
    setsError;

  if (loading) {
    return (
      <section className="catalogue-status-card">
        {isTurkish
          ? "Bölge yükleniyor..."
          : "Loading region..."}
      </section>
    );
  }

  if (error) {
    return (
      <section className="catalogue-status-card catalogue-error-card">
        {error}
      </section>
    );
  }

  if (!region) {
    return (
      <section className="catalogue-status-card catalogue-error-card">
        {isTurkish
          ? "Bölge bulunamadı."
          : "Region not found."}
      </section>
    );
  }

  const regionIconPath =
    `/images/regions/${region.id}.png`;

  return (
    <section className="region-details-page">
      <Link
        to="/regions"
        className="set-details-back"
      >
        ←{" "}
        {isTurkish
          ? "Bölgelere dön"
          : "Back to regions"}
      </Link>

      <header className="page-heading">
        <p className="section-eyebrow">
          {isTurkish
            ? "SCALE WORLD KATALOĞU"
            : "SCALE WORLD CATALOGUE"}
        </p>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "16px",
          }}
        >
          <div
            className="region-card-icon"
            style={{
              flexShrink: 0,
            }}
          >
            <img
              src={
                regionIconPath
              }
              alt={`${region.name} region`}
            />
          </div>

          <div>
            <h1>
              {region.name}
            </h1>

            <p>
              {isTurkish
                ? `${region.name} altında yayınlanan Pokémon Scale World ürünleri.`
                : `Pokémon Scale World products released under ${region.name}.`}
            </p>
          </div>
        </div>
      </header>

      <section className="collection-summary-grid">
        <RegionSummaryCard
          label={
            isTurkish
              ? "Toplam Set"
              : "Total Sets"
          }
          value={
            regionSets.length
          }
        />

        <RegionSummaryCard
          label={
            isTurkish
              ? "Köken Figürü"
              : "Origin Figures"
          }
          value={
            region.figureCount ||
            0
          }
        />
      </section>

      <section className="collection-section">
        <div className="collection-section-heading">
          <div>
            <p className="section-eyebrow">
              {isTurkish
                ? "ÜRÜNLER"
                : "PRODUCTS"}
            </p>

            <h2>
              {isTurkish
                ? `${region.name} Setleri`
                : `${region.name} Sets`}
            </h2>
          </div>

          <span>
            {regionSets.length}
          </span>
        </div>

        {regionSets.length ===
        0 ? (
          <div className="catalogue-status-card">
            {isTurkish
              ? "Bu bölgeye henüz ürün eklenmedi."
              : "No products have been added to this region yet."}
          </div>
        ) : (
          <div className="collection-set-grid">
            {regionSets.map(
              (set) => {
                const setNumber =
                  set.setNumber ||
                  set.id;

                const isUpcoming =
                  set.releaseStatus ===
                  "upcoming";

                const isCancelled =
                  set.releaseStatus ===
                  "cancelled";

                return (
                  <Link
                    key={
                      setNumber
                    }
                    to={`/sets/${setNumber}`}
                    className="collection-set-card"
                    style={{
                      textDecoration:
                        "none",
                      color:
                        "inherit",
                    }}
                  >
                    <div className="collection-set-image">
                      {set.boxImagePath ? (
                        <AdminAlignedSetImage
                          set={set}
                        />
                      ) : (
                        <span>
                          No Image
                        </span>
                      )}
                    </div>

                    <span>
                      #{setNumber}
                    </span>

                    <h3>
                      {
                        set.englishName
                      }
                    </h3>

                    {isUpcoming && (
                      <small>
                        {isTurkish
                          ? "YAKINDA"
                          : "UPCOMING"}
                      </small>
                    )}

                    {isCancelled && (
                      <small>
                        {isTurkish
                          ? "İPTAL EDİLDİ"
                          : "CANCELLED"}
                      </small>
                    )}
                  </Link>
                );
              }
            )}
          </div>
        )}
      </section>
    </section>
  );
}

function AdminAlignedSetImage({
  set,
}) {
  return (
    <div
      style={{
        width: "min(100%, 201.6px)",
        height: "180px",
        padding: "8.64px",
        overflow: "hidden",
        display: "grid",
        placeItems: "center",
        margin: "0 auto",
        background: "#ffffff",
      }}
    >
      <img
        src={set.boxImagePath}
        alt={set.englishName}
        style={{
          width: "100%",
          height: "100%",
          display: "block",
          objectFit: "contain",
          transform:
            getImageTransform(
              set,
              -4
            ),
          transformOrigin:
            "center center",
        }}
      />
    </div>
  );
}


function getImageTransform(
  item,
  verticalBias = 0
) {
  const offsetX =
    Number(
      item?.imagePositionX ??
      50
    ) - 50;

  const offsetY =
    (
      Number(
        item?.imagePositionY ??
        50
      ) - 50
    ) + verticalBias;

  const scale =
    Number(
      item?.imageScale ??
      1
    ) || 1;

  return (
    `translate(${offsetX}%, ${offsetY}%) scale(${scale})`
  );
}


function RegionSummaryCard({
  label,
  value,
}) {
  return (
    <article className="collection-summary-card">
      <span>
        {label}
      </span>

      <strong>
        {value}
      </strong>
    </article>
  );
}

export default RegionDetails;