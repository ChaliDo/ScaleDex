import {
  useEffect,
  useState,
} from "react";

import {
  getRegions,
} from "../services/regionService";

export function useRegions() {
  const [
    regions,
    setRegions,
  ] = useState([]);

  const [
    regionsLoading,
    setRegionsLoading,
  ] = useState(true);

  const [
    regionsError,
    setRegionsError,
  ] = useState("");

  async function loadRegions() {
    setRegionsLoading(true);
    setRegionsError("");

    try {
      const result =
        await getRegions();

      setRegions(result);
    } catch (error) {
      console.error(
        "Regions could not be loaded:",
        error
      );

      setRegionsError(
        error.message ||
          "Regions could not be loaded."
      );
    } finally {
      setRegionsLoading(false);
    }
  }

  useEffect(() => {
    loadRegions();
  }, []);

  return {
    regions,
    regionsLoading,
    regionsError,
    reloadRegions:
      loadRegions,
  };
}

export default useRegions;