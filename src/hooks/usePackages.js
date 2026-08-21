import {
  useEffect,
  useState,
} from "react";

import {
  getPackagesBySet,
} from "../services/packageService";


export default function usePackages(
  setNumbers = []
) {
  const [
    packages,
    setPackages,
  ] = useState([]);

  const [
    packagesLoading,
    setPackagesLoading,
  ] = useState(true);

  const [
    packagesError,
    setPackagesError,
  ] = useState("");


  useEffect(() => {
    let cancelled =
      false;


    async function loadPackages() {
      try {
        setPackagesLoading(
          true
        );

        setPackagesError(
          ""
        );


        const normalizedSetNumbers =
          [
            ...new Set(
              (
                setNumbers ||
                []
              )
                .map(
                  normalizeSetNumber
                )
                .filter(
                  Boolean
                )
            ),
          ];


        if (
          normalizedSetNumbers.length ===
          0
        ) {
          if (!cancelled) {
            setPackages([]);
          }

          return;
        }


        /*
         * Paketleri paralel yükle.
         *
         * Eski sürüm her seti sırayla
         * await ettiği için özellikle
         * çok sayıda sette yavaştı.
         */

        const results =
          await Promise.all(
            normalizedSetNumbers.map(
              async (
                setNumber
              ) => {
                const data =
                  await getPackagesBySet(
                    setNumber
                  );


                return (
                  Array.isArray(
                    data
                  )
                    ? data
                    : []
                ).map(
                  (
                    packageData
                  ) => ({
                    ...packageData,

                    /*
                     * KRİTİK:
                     *
                     * package document ID sadece
                     * "01", "02" vb.
                     *
                     * Flat array'e geçerken
                     * hangi sete ait olduğunu
                     * burada koruyoruz.
                     */
                    setNumber,
                  })
                );
              }
            )
          );


        if (cancelled) {
          return;
        }


        setPackages(
          results.flat()
        );
      } catch (error) {
        console.error(
          "Packages loading failed:",
          error
        );


        if (!cancelled) {
          setPackagesError(
            error.message ||
            "Packages could not be loaded."
          );
        }
      } finally {
        if (!cancelled) {
          setPackagesLoading(
            false
          );
        }
      }
    }


    loadPackages();


    return () => {
      cancelled =
        true;
    };
  }, [
    JSON.stringify(
      setNumbers
    ),
  ]);


  return {
    packages,
    packagesLoading,
    packagesError,
  };
}


function normalizeSetNumber(
  value
) {
  const numericPart =
    String(
      value ||
      ""
    ).replace(
      /\D/g,
      ""
    );


  if (!numericPart) {
    return "";
  }


  return numericPart.padStart(
    3,
    "0"
  );
}