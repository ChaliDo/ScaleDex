import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  createEmptyCollection,
  subscribeToCollection,
} from "../services/collectionService";

export function useCollection(
  userUid
) {
  const [
    collectionData,
    setCollectionData,
  ] = useState(
    createEmptyCollection()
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
        createEmptyCollection()
      );

      setCollectionLoading(
        false
      );

      setCollectionError("");

      return undefined;
    }

    setCollectionLoading(true);
    setCollectionError("");

    const unsubscribe =
      subscribeToCollection(
        userUid,

        (nextCollection) => {
          setCollectionData(
            nextCollection
          );

          setCollectionLoading(
            false
          );
        },

        (error) => {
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

  /*
   * Backwards compatibility.
   *
   * Eski ekranlarımız:
   *
   * ownedFigures[figureId] === true
   *
   * şeklinde kontrol yaptığı için
   * ownedFigureIds dizisini ayrıca
   * object/map haline getiriyoruz.
   */
  const ownedFigures =
    useMemo(() => {
      const result = {};

      (
        collectionData
          .ownedFigureIds || []
      ).forEach(
        (figureId) => {
          result[figureId] =
            true;
        }
      );

      return result;
    }, [
      collectionData
        .ownedFigureIds,
    ]);

  return {
    collectionData,

    ownedSetIds:
      collectionData
        .ownedSetIds || [],

    ownedPackageIds:
      collectionData
        .ownedPackageIds || [],

    ownedFigureIds:
      collectionData
        .ownedFigureIds || [],

    /*
     * Eski SetDetails kodunun
     * çalışmaya devam etmesi için.
     */
    ownedFigures,

    collectionLoading,
    collectionError,
  };
}

export default useCollection;