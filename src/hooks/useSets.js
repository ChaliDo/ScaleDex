import {
  useCallback,
  useEffect,
  useState,
} from "react";

import {
  getSets,
} from "../services/setService";

export function useSets() {
  const [
    sets,
    setSets,
  ] = useState([]);

  const [
    setsLoading,
    setSetsLoading,
  ] = useState(true);

  const [
    setsError,
    setSetsError,
  ] = useState("");

  const loadSets =
    useCallback(
      async () => {
        setSetsLoading(true);
        setSetsError("");

        try {
          const result =
            await getSets();

          setSets(result);
        } catch (error) {
          console.error(
            "Sets could not be loaded:",
            error
          );

          setSetsError(
            error.message ||
              "Sets could not be loaded."
          );
        } finally {
          setSetsLoading(false);
        }
      },
      []
    );

  useEffect(() => {
    loadSets();
  }, [loadSets]);

  return {
    sets,
    setsLoading,
    setsError,
    reloadSets:
      loadSets,
  };
}

export default useSets;