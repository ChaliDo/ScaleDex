import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  createEmptyCollectionResult,
  subscribeToCollection,
} from "../services/collectionService";


export function useCollection(
  userUid
) {
  const [
    collectionData,
    setCollectionData,
  ] = useState(
    createEmptyCollectionResult()
  );


  const [
    collectionLoading,
    setCollectionLoading,
  ] = useState(true);


  const [
    collectionError,
    setCollectionError,
  ] = useState("");


  useEffect(() => {
    if (!userUid) {
      setCollectionData(
        createEmptyCollectionResult()
      );

      setCollectionLoading(
        false
      );

      setCollectionError(
        ""
      );

      return undefined;
    }


    setCollectionLoading(
      true
    );

    setCollectionError(
      ""
    );


    const unsubscribe =
      subscribeToCollection(
        userUid,

        (
          nextCollection
        ) => {
          setCollectionData(
            nextCollection
          );

          setCollectionLoading(
            false
          );

          /*
           * Offline snapshot başarıyla geldiyse eski network
           * hatasını ekranda tutmuyoruz.
           */
          setCollectionError(
            ""
          );
        },

        (
          error
        ) => {
          console.error(
            "Collection could not be loaded:",
            error
          );


          setCollectionError(
            error?.message ||
            "Collection could not be loaded."
          );


          setCollectionLoading(
            false
          );
        }
      );


    return unsubscribe;

  }, [
    userUid,
  ]);


  /* =======================================================
     LEGACY OWNED FIGURE MAP
  ======================================================= */

  const ownedFigures =
    useMemo(
      () => {
        const result =
          {};


        (
          collectionData
            .ownedFigureIds ||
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
          .ownedFigureIds,
      ]
    );


  /* =======================================================
     OFFLINE STATE
  ======================================================= */

  const collectionSource =
    collectionData.source ||
    "empty";


  const collectionFromCache =
    collectionData.fromCache ===
    true;


  const collectionLastSyncedAt =
    collectionData.lastSyncedAt ||
    null;


  const collectionOffline =
    collectionSource ===
      "offline-snapshot" ||
    collectionSource ===
      "firestore-cache";


  return {
    collectionData,

    ownedSetIds:
      collectionData
        .ownedSetIds ||
      [],

    ownedPackageIds:
      collectionData
        .ownedPackageIds ||
      [],

    ownedFigureIds:
      collectionData
        .ownedFigureIds ||
      [],

    ownedFigures,

    collectionLoading,
    collectionError,

    /*
     * Yeni offline metadata
     */

    collectionSource,

    collectionFromCache,

    collectionOffline,

    collectionLastSyncedAt,
  };
}


export default useCollection;