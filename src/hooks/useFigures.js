import {
  useCallback,
  useEffect,
  useState,
} from "react";

import {
  getFigures,
} from "../services/figureService";

export function useFigures() {
  const [
    figures,
    setFigures,
  ] = useState([]);

  const [
    figuresLoading,
    setFiguresLoading,
  ] = useState(true);

  const [
    figuresError,
    setFiguresError,
  ] = useState("");

  const loadFigures =
    useCallback(
      async () => {
        setFiguresLoading(true);
        setFiguresError("");

        try {
          const result =
            await getFigures();

          setFigures(
            Array.isArray(result)
              ? result
              : []
          );
        } catch (error) {
          console.error(
            "Figures could not be loaded:",
            error
          );

          setFiguresError(
            error?.message ||
              "Figures could not be loaded."
          );
        } finally {
          setFiguresLoading(false);
        }
      },
      []
    );

  useEffect(() => {
    loadFigures();
  }, [loadFigures]);

  return {
    figures,
    figuresLoading,
    figuresError,
    reloadFigures:
      loadFigures,
  };
}

export default useFigures;