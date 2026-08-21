import {
  useEffect,
  useMemo,
  useState,
} from "react";


function PackagePreview({
  packageData,
  variant = null,
  alt = "",
}) {
  const [
    imageFailed,
    setImageFailed,
  ] = useState(false);


  /* =======================================================
     SET NUMBER
  ======================================================= */

  const setNumber =
    useMemo(
      () => {
        const raw =
          String(
            packageData?.setNumber ||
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
      },
      [
        packageData?.setNumber,
      ]
    );


  /* =======================================================
     PACKAGE NUMBER
  ======================================================= */

  const packageNumber =
    useMemo(
      () => {
        const raw =
          String(
            packageData?.packageNumber ||
            packageData?.id ||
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
      },
      [
        packageData?.packageNumber,
        packageData?.id,
      ]
    );


  /* =======================================================
     VARIANT ID
  ======================================================= */

  const variantId =
    useMemo(
      () =>
        String(
          variant?.id ||
          ""
        )
          .trim()
          .toUpperCase(),
      [
        variant?.id,
      ]
    );


  /* =======================================================
     PACKAGE ID
  ======================================================= */

  const packageId =
    useMemo(
      () => {
        if (
          !setNumber ||
          !packageNumber
        ) {
          return "";
        }


        return (
          `${setNumber}-${packageNumber}`
        );
      },
      [
        setNumber,
        packageNumber,
      ]
    );


  /* =======================================================
     IMAGE PATH

     Fixed:
     /images/packages/001-01.jpg

     Variant:
     /images/packages/009-04-A.jpg
  ======================================================= */

  const imagePath =
    useMemo(
      () => {
        if (!packageId) {
          return "";
        }


        if (variantId) {
          return (
            `/images/packages/${packageId}-${variantId}.jpg`
          );
        }


        return (
          `/images/packages/${packageId}.jpg`
        );
      },
      [
        packageId,
        variantId,
      ]
    );


  /* =======================================================
     RESET ERROR WHEN PACKAGE CHANGES
  ======================================================= */

  useEffect(() => {
    setImageFailed(
      false
    );
  }, [
    imagePath,
  ]);


  /* =======================================================
     FALLBACK
  ======================================================= */

  if (
    !imagePath ||
    imageFailed
  ) {
    return (
      <div className="package-preview package-preview-empty">

        <span>
          PKG
        </span>

      </div>
    );
  }


  /* =======================================================
     IMAGE
  ======================================================= */

  return (
    <div className="package-preview package-preview-real">

      <img
        src={
          imagePath
        }
        alt={
          alt ||
          packageId
        }
        onError={
          () =>
            setImageFailed(
              true
            )
        }
      />

    </div>
  );
}


export default PackagePreview;