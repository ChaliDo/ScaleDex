import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  createEmptyCollectionResult,
  subscribeToCollection,
} from "../services/collectionService";


export default function useCollection(
  userId
) {
  const [
    collectionData,
    setCollectionData,
  ] = useState(
    createEmptyCollectionResult()
  );


  const [
    loading,
    setLoading,
  ] = useState(
    true
  );


  const [
    error,
    setError,
  ] = useState(
    ""
  );


  useEffect(() => {
    if (!userId) {
      setCollectionData(
        createEmptyCollectionResult()
      );

      setLoading(
        false
      );

      setError(
        ""
      );

      return () => {};
    }


    setLoading(
      true
    );

    setError(
      ""
    );


    const unsubscribe =
      subscribeToCollection(
        userId,

        (
          nextCollection
        ) => {
          setCollectionData({
            ...createEmptyCollectionResult(),
            ...nextCollection,
          });


          setLoading(
            false
          );


          setError(
            ""
          );
        },

        (
          subscriptionError
        ) => {
          console.error(
            "Collection hook error:",
            subscriptionError
          );


          setError(
            subscriptionError?.message ||
            "Collection could not be loaded."
          );


          setLoading(
            false
          );
        }
      );


    return () => {
      unsubscribe?.();
    };

  }, [
    userId,
  ]);


  /* =======================================================
     LEGACY OWNED FIGURES MAP

     Eski ekranlar / servisler ownedFigures[figureId] === true
     bekleyebilir. Bu yapıyı koruyoruz.
  ======================================================= */

  const ownedFigures =
    useMemo(
      () => {
        const result =
          {};


        (
          collectionData
            ?.ownedFigureIds ||
          []
        ).forEach(
          (
            figureId
          ) => {
            result[
              figureId
            ] =
              true;
          }
        );


        return result;
      },
      [
        collectionData
          ?.ownedFigureIds,
      ]
    );


  /* =======================================================
     QUANTITY MAPS
  ======================================================= */

  const figureQuantities =
    useMemo(
      () => ({
        ...(
          collectionData
            ?.figureQuantities ||
          {}
        ),
      }),
      [
        collectionData
          ?.figureQuantities,
      ]
    );


  const setQuantities =
    useMemo(
      () => ({
        ...(
          collectionData
            ?.setQuantities ||
          {}
        ),
      }),
      [
        collectionData
          ?.setQuantities,
      ]
    );


  const packageQuantities =
    useMemo(
      () => ({
        ...(
          collectionData
            ?.packageQuantities ||
          {}
        ),
      }),
      [
        collectionData
          ?.packageQuantities,
      ]
    );


  return {
    ownedSetIds:
      collectionData
        ?.ownedSetIds ||
      [],

    ownedPackageIds:
      collectionData
        ?.ownedPackageIds ||
      [],

    ownedFigureIds:
      collectionData
        ?.ownedFigureIds ||
      [],

    ownedFigures,


    figureQuantities,

    setQuantities,

    packageQuantities,


    collectionLoading:
      loading,

    collectionError:
      error,

    collectionOffline:
      collectionData
        ?.fromCache ===
      true,

    collectionSource:
      collectionData
        ?.source ||
      "empty",

    collectionLastSyncedAt:
      collectionData
        ?.lastSyncedAt ||
      null,
  };
}