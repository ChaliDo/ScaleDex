import {
  useEffect,
  useState,
} from "react";

import {
  Link,
} from "react-router-dom";

import AddFigureForm from "../components/AddFigureForm";
import AddRegionForm from "../components/AddRegionForm";
import AddSetForm from "../components/AddSetForm";

import {
  useAuth,
} from "../context/AuthContext";

import {
  useLanguage,
} from "../context/LanguageContext";

import {
  seedRegions,
} from "../services/catalogSeedService";

import {
  rebuildRegionFigureCounts,
} from "../services/regionService";

import {
  runCatalogHealthCheck,
} from "../services/catalogHealthService";

import {
  getAdminAppStats,
} from "../services/adminStatsService";

export const ADMIN_UID =
  "gfWu8OkoaMP7jifEzRrxO8YqcZ22";

function Admin() {
  const {
    user,
  } = useAuth();

  const {
    language,
  } = useLanguage();

  const [
    seeding,
    setSeeding,
  ] = useState(false);

  const [
    rebuildingRegionCounts,
    setRebuildingRegionCounts,
  ] = useState(false);


  const [
    checkingCatalogHealth,
    setCheckingCatalogHealth,
  ] = useState(false);


  const [
    catalogHealth,
    setCatalogHealth,
  ] = useState(null);

  const [
    message,
    setMessage,
  ] = useState("");

  const [
    error,
    setError,
  ] = useState("");


  const [
    appStats,
    setAppStats,
  ] = useState(null);


  const [
    statsLoading,
    setStatsLoading,
  ] = useState(true);


  const [
    statsError,
    setStatsError,
  ] = useState("");


  const isTurkish =
    language === "tr";

  const isAdmin =
    user?.uid === ADMIN_UID;


  useEffect(() => {
    let cancelled =
      false;


    async function loadAppStats() {
      if (!isAdmin) {
        setStatsLoading(
          false
        );

        return;
      }


      setStatsLoading(
        true
      );

      setStatsError(
        ""
      );


      try {
        const stats =
          await getAdminAppStats();


        if (!cancelled) {
          setAppStats(
            stats
          );
        }

      } catch (
        loadError
      ) {
        console.error(
          "Admin app stats could not be loaded:",
          loadError
        );


        if (!cancelled) {
          setStatsError(
            loadError?.message ||
            (
              isTurkish
                ? "Uygulama istatistikleri yüklenemedi."
                : "App statistics could not be loaded."
            )
          );
        }

      } finally {
        if (!cancelled) {
          setStatsLoading(
            false
          );
        }
      }
    }


    loadAppStats();


    return () => {
      cancelled =
        true;
    };

  }, [
    isAdmin,
    isTurkish,
  ]);


  async function handleSeedRegions() {
    if (
      seeding ||
      !isAdmin
    ) {
      return;
    }

    setSeeding(true);
    setMessage("");
    setError("");

    try {
      const count =
        await seedRegions();

      setMessage(
        isTurkish
          ? `${count} bölge başarıyla güncellendi.`
          : `${count} regions were updated successfully.`
      );
    } catch (seedError) {
      console.error(
        "Region seed failed:",
        seedError
      );

      setError(
        seedError?.message ||
          (
            isTurkish
              ? "Bölgeler güncellenemedi."
              : "Regions could not be updated."
          )
      );
    } finally {
      setSeeding(false);
    }
  }

  async function handleCatalogHealthCheck() {

    if (
      checkingCatalogHealth ||
      !isAdmin
    ) {
      return;
    }


    setCheckingCatalogHealth(true);
    setMessage("");
    setError("");


    try {

      const result =
        await runCatalogHealthCheck();


      setCatalogHealth(
        result
      );


      setMessage(
        isTurkish
          ? "Katalog sağlık kontrolü tamamlandı."
          : "Catalog health check completed."
      );


    } catch (healthError) {

      console.error(
        "Catalog health failed:",
        healthError
      );


      setError(
        healthError?.message ||
        (
          isTurkish
            ? "Katalog kontrolü başarısız."
            : "Catalog health check failed."
        )
      );

    } finally {

      setCheckingCatalogHealth(false);

    }

  }



  async function handleRebuildRegionFigureCounts() {
    if (
      rebuildingRegionCounts ||
      !isAdmin
    ) {
      return;
    }

    setRebuildingRegionCounts(
      true
    );

    setMessage("");
    setError("");

    try {
      const result =
        await rebuildRegionFigureCounts();

      console.log(
        "Region figure count rebuild result:",
        result
      );

      if (
        result.skippedFigures >
        0
      ) {
        setMessage(
          isTurkish
            ? `${result.countedFigures} figür bölgelere başarıyla dağıtıldı. ${result.skippedFigures} kayıt köken bölgesi olmadığı veya geçersiz olduğu için atlandı.`
            : `${result.countedFigures} figures were successfully assigned to regions. ${result.skippedFigures} records were skipped because their origin region was missing or invalid.`
        );

        return;
      }

      setMessage(
        isTurkish
          ? `${result.countedFigures} figürün bölge sayacı başarıyla yeniden hesaplandı.`
          : `Region counts were successfully rebuilt for ${result.countedFigures} figures.`
      );
    } catch (rebuildError) {
      console.error(
        "Region figure count rebuild failed:",
        rebuildError
      );

      setError(
        rebuildError?.message ||
          (
            isTurkish
              ? "Bölge figür sayaçları yeniden hesaplanamadı."
              : "Region figure counts could not be rebuilt."
          )
      );
    } finally {
      setRebuildingRegionCounts(
        false
      );
    }
  }

  if (!isAdmin) {
    return (
      <section className="placeholder-page">
        <p className="section-eyebrow">
          {isTurkish
            ? "ERİŞİM REDDEDİLDİ"
            : "ACCESS DENIED"}
        </p>

        <h1>
          {isTurkish
            ? "Bu sayfaya erişemezsin"
            : "You cannot access this page"}
        </h1>
      </section>
    );
  }

  return (
    <section className="admin-page">
      <header className="admin-page-header">
        <div>
          <p className="section-eyebrow">
            SCALEDEX ADMIN
          </p>

          <h1>
            {isTurkish
              ? "Yönetim Merkezi"
              : "Management Hub"}
          </h1>

          <p>
            {isTurkish
              ? "Bölgeleri, setleri, paketleri ve figürleri tek merkezden yönet."
              : "Manage regions, sets, packages and figures from one place."}
          </p>
        </div>

        <span className="admin-badge">
          ADMIN
        </span>
      </header>


      <section className="admin-analytics-section">

        <div className="admin-analytics-heading">

          <div>
            <p className="section-eyebrow">
              {isTurkish
                ? "UYGULAMA İSTATİSTİKLERİ"
                : "APP ANALYTICS"}
            </p>

            <h2>
              {isTurkish
                ? "ScaleDex Kullanımı"
                : "ScaleDex Usage"}
            </h2>
          </div>

        </div>


        <div className="admin-analytics-grid">

          <article className="admin-analytics-card">

            <span>
              {isTurkish
                ? "Kayıtlı Kullanıcı"
                : "Registered Users"}
            </span>

            <strong>
              {statsLoading
                ? "..."
                : (
                    appStats?.totalUsers ??
                    0
                  )}
            </strong>

            <small>
              {isTurkish
                ? "ScaleDex hesabı oluşturmuş toplam kullanıcı"
                : "Total users who have created a ScaleDex account"}
            </small>

          </article>

        </div>


        {statsError && (
          <p className="admin-message admin-message-error">
            {statsError}
          </p>
        )}

      </section>


      <section className="admin-cms-grid">
        <AdminCmsCard
          iconPath="/images/admin/bolge-yonetimi.png"
          eyebrow={
            isTurkish
              ? "BÖLGELER"
              : "REGIONS"
          }
          title={
            isTurkish
              ? "Bölge Yönetimi"
              : "Region Management"
          }
          description={
            isTurkish
              ? "Mevcut bölgeleri güncelle, yeni bölge ekle veya figür sayaçlarını yeniden hesapla."
              : "Update regions, add new ones or rebuild figure counts."
          }
        >
          <button
            type="button"
            className="admin-primary-button"
            onClick={
              handleSeedRegions
            }
            disabled={
              seeding ||
              rebuildingRegionCounts
            }
          >
            {seeding
              ? (
                  isTurkish
                    ? "Güncelleniyor..."
                    : "Updating..."
                )
              : (
                  isTurkish
                    ? "Bölgeleri Güncelle"
                    : "Update Regions"
                )}
          </button>

          <button
            type="button"
            className="admin-secondary-button"
            onClick={
              handleRebuildRegionFigureCounts
            }
            disabled={
              rebuildingRegionCounts ||
              seeding
            }
          >
            {rebuildingRegionCounts
              ? (
                  isTurkish
                    ? "Sayaçlar Hesaplanıyor..."
                    : "Rebuilding Counts..."
                )
              : (
                  isTurkish
                    ? "Figür Sayaçlarını Yeniden Hesapla"
                    : "Rebuild Figure Counts"
                )}
          </button>

          <a
            href="#add-region"
            className="admin-secondary-link"
          >
            {isTurkish
              ? "Yeni Bölge Ekle"
              : "Add New Region"}
          </a>
        </AdminCmsCard>

        <AdminCmsCard
          iconPath="/images/admin/set-yonetimi.png"
          eyebrow={
            isTurkish
              ? "SETLER"
              : "SETS"
          }
          title={
            isTurkish
              ? "Set Yönetimi"
              : "Set Management"
          }
          description={
            isTurkish
              ? "Yeni ürün ekle veya mevcut ürün bilgilerini düzenle."
              : "Add new products or edit existing product information."
          }
        >
          <a
            href="#add-set"
            className="admin-card-link"
          >
            {isTurkish
              ? "Yeni Set Ekle"
              : "Add New Set"}
          </a>

          <Link
            to="/admin/sets/edit"
            className="admin-secondary-link"
          >
            {isTurkish
              ? "Set Düzenle"
              : "Edit Sets"}
          </Link>
        </AdminCmsCard>

        <AdminCmsCard
          iconPath="/images/admin/paket-yonetimi.png"
          eyebrow={
            isTurkish
              ? "PAKETLER"
              : "PACKAGES"
          }
          title={
            isTurkish
              ? "Paket Yönetimi"
              : "Package Management"
          }
          description={
            isTurkish
              ? "Bir setin fiziksel paketlerini oluştur ve içindeki figürleri eşleştir."
              : "Create physical packages for a set and assign the figures inside them."
          }
        >
          <Link
            to="/admin/packages"
            className="admin-card-link"
          >
            {isTurkish
              ? "Paketleri Yönet"
              : "Manage Packages"}
          </Link>
        </AdminCmsCard>

        <AdminCmsCard
          iconPath="/images/admin/icon_set_content.png"
          eyebrow={
            isTurkish
              ? "KATALOG"
              : "CATALOG"
          }
          title="Catalog Health"
          description={
            isTurkish
              ? "Eksik bağlantıları ve katalog sorunlarını kontrol et."
              : "Check missing links and catalog issues."
          }
        >
          <button
            type="button"
            className="admin-primary-button"
            onClick={
              handleCatalogHealthCheck
            }
            disabled={
              checkingCatalogHealth
            }
          >
            {
              checkingCatalogHealth
                ? (
                  isTurkish
                    ? "Kontrol Ediliyor..."
                    : "Checking..."
                )
                : (
                  isTurkish
                    ? "Katalogu Kontrol Et"
                    : "Run Health Check"
                )
            }
          </button>
        </AdminCmsCard>


        <AdminCmsCard
          iconPath="/images/admin/figur-yonetimi.png"
          eyebrow={
            isTurkish
              ? "FİGÜRLER"
              : "FIGURES"
          }
          title={
            isTurkish
              ? "Figür Yönetimi"
              : "Figure Management"
          }
          description={
            isTurkish
              ? "Yeni figür ekle veya mevcut figür detaylarını düzenle."
              : "Add new figures or edit existing figure details."
          }
        >
          <a
            href="#add-figure"
            className="admin-card-link"
          >
            {isTurkish
              ? "Yeni Figür Ekle"
              : "Add New Figure"}
          </a>

          <Link
            to="/admin/figures/edit"
            className="admin-secondary-link"
          >
            {isTurkish
              ? "Figür Düzenle"
              : "Edit Figures"}
          </Link>
        </AdminCmsCard>
      </section>

      {message && (
        <p className="admin-message admin-message-success">
          {message}
        </p>
      )}

      {error && (
        <p className="admin-message admin-message-error">
          {error}
        </p>
      )}


      {catalogHealth && (
        <section
          className="admin-health-report"
          style={{
            marginTop: "24px",
            padding: "24px",
            borderRadius: "20px",
            border: "1px solid rgba(255,255,255,0.08)",
            background: "rgba(255,255,255,0.03)",
          }}
        >

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              gap: "16px",
              alignItems: "center",
              flexWrap: "wrap",
              marginBottom: "20px",
            }}
          >
            <div>
              <p className="section-eyebrow">
                {
                  isTurkish
                    ? "KATALOG SAĞLIĞI"
                    : "CATALOG HEALTH"
                }
              </p>

              <h2 style={{ margin: 0 }}>
                {
                  isTurkish
                    ? "Sağlık Raporu"
                    : "Health Report"
                }
              </h2>
            </div>

            <strong>
              {
                catalogHealth.summary.totalIssues === 0
                  ? (
                    isTurkish
                      ? "✅ Katalog sağlıklı"
                      : "✅ Catalog healthy"
                  )
                  : (
                    isTurkish
                      ? `⚠ ${catalogHealth.summary.totalIssues} sorun`
                      : `⚠ ${catalogHealth.summary.totalIssues} issues`
                  )
              }
            </strong>
          </div>


          <div
            style={{
              display: "grid",
              gridTemplateColumns:
                "repeat(auto-fit, minmax(160px, 1fr))",
              gap: "14px",
              marginBottom: "24px",
            }}
          >
            {
              [
                {
                  label:
                    isTurkish
                      ? "Toplam Sorun"
                      : "Total Issues",
                  value:
                    catalogHealth.summary.totalIssues,
                },
                {
                  label:
                    isTurkish
                      ? "Figür Sorunları"
                      : "Figure Issues",
                  value:
                    catalogHealth.summary.figureIssues,
                },
                {
                  label:
                    isTurkish
                      ? "Paket Sorunları"
                      : "Package Issues",
                  value:
                    catalogHealth.summary.packageIssues,
                },
                {
                  label:
                    isTurkish
                      ? "Set Sorunları"
                      : "Set Issues",
                  value:
                    catalogHealth.summary.setIssues,
                },
              ].map(
                (item) => (
                  <article
                    key={item.label}
                    style={{
                      padding: "18px",
                      borderRadius: "16px",
                      border:
                        "1px solid rgba(255,255,255,0.08)",
                      background:
                        "rgba(255,255,255,0.025)",
                    }}
                  >
                    <small>
                      {item.label}
                    </small>

                    <div
                      style={{
                        marginTop: "8px",
                        fontSize: "28px",
                        fontWeight: 800,
                      }}
                    >
                      {item.value}
                    </div>
                  </article>
                )
              )
            }
          </div>


          {
            catalogHealth.issues.length === 0
              ? (
                <div
                  style={{
                    padding: "18px",
                    borderRadius: "16px",
                    border:
                      "1px solid rgba(46,204,113,0.22)",
                    background:
                      "rgba(46,204,113,0.08)",
                  }}
                >
                  <strong>
                    {
                      isTurkish
                        ? "✅ Sorun bulunamadı."
                        : "✅ No issues found."
                    }
                  </strong>
                </div>
              )
              : (
                <div
                  style={{
                    display: "grid",
                    gap: "12px",
                  }}
                >
                  {
                    catalogHealth.issues.map(
                      (issue, index) => (
                        <article
                          key={`${issue.type}-${issue.id}-${index}`}
                          style={{
                            padding: "16px",
                            borderRadius: "14px",
                            border:
                              "1px solid rgba(255,255,255,0.08)",
                            background:
                              "rgba(255,255,255,0.025)",
                          }}
                        >
                          <div
                            style={{
                              display: "flex",
                              justifyContent: "space-between",
                              gap: "12px",
                              flexWrap: "wrap",
                              marginBottom: "6px",
                            }}
                          >
                            <strong>
                              {issue.type.toUpperCase()}
                            </strong>

                            <code>
                              {issue.id}
                            </code>
                          </div>

                          <p style={{ margin: 0 }}>
                            {issue.problem}
                          </p>
                        </article>
                      )
                    )
                  }
                </div>
              )
          }

        </section>
      )}

      <section
        id="add-region"
        className="admin-form-section"
      >
        <div className="admin-form-section-heading">
          <div>
            <p className="section-eyebrow">
              {isTurkish
                ? "BÖLGELER"
                : "REGIONS"}
            </p>

            <h2>
              {isTurkish
                ? "Yeni Bölge"
                : "New Region"}
            </h2>
          </div>

          <span className="admin-form-section-icon">
            <img
              src="/images/admin/icon_region.png"
              alt=""
            />
          </span>
        </div>

        <AddRegionForm />
      </section>

      <section
        id="add-set"
        className="admin-form-section"
      >
        <div className="admin-form-section-heading">
          <div>
            <p className="section-eyebrow">
              {isTurkish
                ? "SETLER"
                : "SETS"}
            </p>

            <h2>
              {isTurkish
                ? "Yeni Set"
                : "New Set"}
            </h2>
          </div>

          <span className="admin-form-section-icon">
            <img
              src="/images/admin/icon_product.png"
              alt=""
            />
          </span>
        </div>

        <AddSetForm />
      </section>

      <section
        id="add-figure"
        className="admin-form-section"
      >
        <div className="admin-form-section-heading">
          <div>
            <p className="section-eyebrow">
              {isTurkish
                ? "FİGÜRLER"
                : "FIGURES"}
            </p>

            <h2>
              {isTurkish
                ? "Yeni Figür"
                : "New Figure"}
            </h2>
          </div>

          <span className="admin-form-section-icon">
            <img
              src="/images/admin/icon_set_content.png"
              alt=""
            />
          </span>
        </div>

        <AddFigureForm />
      </section>
    </section>
  );
}

function AdminCmsCard({
  iconPath,
  eyebrow,
  title,
  description,
  children,
}) {
  return (
    <article className="admin-cms-card">
      <div className="admin-cms-card-top">
        <span className="admin-cms-icon">
          <img
            src={iconPath}
            alt=""
          />
        </span>

        <span className="admin-cms-eyebrow">
          {eyebrow}
        </span>
      </div>

      <div className="admin-cms-copy">
        <h2>
          {title}
        </h2>

        <p>
          {description}
        </p>
      </div>

      <div className="admin-cms-actions">
        {children}
      </div>
    </article>
  );
}

export default Admin;