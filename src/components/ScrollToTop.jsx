import {
  useEffect,
  useRef,
} from "react";

import {
  useLocation,
  useNavigationType,
} from "react-router-dom";


const STORAGE_PREFIX =
  "scaledex-scroll:";


function getScrollStorageKey(
  location
) {
  const locationKey =
    String(
      location?.key ||
      ""
    ).trim();


  if (
    locationKey &&
    locationKey !==
      "default"
  ) {
    return (
      `${STORAGE_PREFIX}${locationKey}`
    );
  }


  return (
    `${STORAGE_PREFIX}${location.pathname}${location.search}`
  );
}


function ScrollToTop() {
  const location =
    useLocation();


  const navigationType =
    useNavigationType();


  const latestScrollY =
    useRef(
      window.scrollY ||
      0
    );


  useEffect(() => {
    if (
      "scrollRestoration" in
      window.history
    ) {
      window.history.scrollRestoration =
        "manual";
    }

    return () => {
      if (
        "scrollRestoration" in
        window.history
      ) {
        window.history.scrollRestoration =
          "auto";
      }
    };
  }, []);


  useEffect(() => {
    const storageKey =
      getScrollStorageKey(
        location
      );


    let frameId =
      0;


    function persistScroll() {
      latestScrollY.current =
        window.scrollY ||
        0;


      try {
        sessionStorage.setItem(
          storageKey,
          String(
            latestScrollY.current
          )
        );
      } catch {
        // Ignore storage failures.
      }
    }


    function handleScroll() {
      if (frameId) {
        return;
      }


      frameId =
        window.requestAnimationFrame(
          () => {
            frameId =
              0;

            persistScroll();
          }
        );
    }


    persistScroll();


    window.addEventListener(
      "scroll",
      handleScroll,
      {
        passive: true,
      }
    );


    return () => {
      if (frameId) {
        window.cancelAnimationFrame(
          frameId
        );
      }


      persistScroll();


      window.removeEventListener(
        "scroll",
        handleScroll
      );
    };

  }, [
    location.key,
    location.pathname,
    location.search,
  ]);


  useEffect(() => {
    const storageKey =
      getScrollStorageKey(
        location
      );


    if (
      navigationType !==
      "POP"
    ) {
      window.requestAnimationFrame(
        () => {
          window.scrollTo(
            0,
            0
          );
        }
      );

      return undefined;
    }


    let targetY =
      0;


    try {
      const stored =
        sessionStorage.getItem(
          storageKey
        );


      const parsed =
        Number(
          stored
        );


      if (
        Number.isFinite(
          parsed
        ) &&
        parsed > 0
      ) {
        targetY =
          parsed;
      }
    } catch {
      targetY =
        0;
    }


    if (
      targetY <= 0
    ) {
      window.requestAnimationFrame(
        () => {
          window.scrollTo(
            0,
            0
          );
        }
      );

      return undefined;
    }


    let cancelled =
      false;

    let frameId =
      0;

    let observer =
      null;

    let timeoutId =
      0;


    function tryRestore() {
      if (cancelled) {
        return;
      }


      const scrollHeight =
        Math.max(
          document.documentElement
            .scrollHeight,
          document.body
            ?.scrollHeight ||
            0
        );


      const maxScroll =
        Math.max(
          0,
          scrollHeight -
            window.innerHeight
        );


      const nextY =
        Math.min(
          targetY,
          maxScroll
        );


      window.scrollTo(
        0,
        nextY
      );


      if (
        maxScroll >= targetY - 2 &&
        Math.abs(
          window.scrollY -
            targetY
        ) <= 4
      ) {
        observer?.disconnect();

        observer =
          null;
      }
    }


    function scheduleRestore() {
      if (frameId) {
        return;
      }


      frameId =
        window.requestAnimationFrame(
          () => {
            frameId =
              0;

            tryRestore();
          }
        );
    }


    scheduleRestore();


    if (
      typeof ResizeObserver !==
      "undefined"
    ) {
      observer =
        new ResizeObserver(
          scheduleRestore
        );


      observer.observe(
        document.documentElement
      );


      if (document.body) {
        observer.observe(
          document.body
        );
      }
    }


    timeoutId =
      window.setTimeout(
        () => {
          tryRestore();

          observer?.disconnect();

          observer =
            null;
        },
        3500
      );


    return () => {
      cancelled =
        true;


      if (frameId) {
        window.cancelAnimationFrame(
          frameId
        );
      }


      if (timeoutId) {
        window.clearTimeout(
          timeoutId
        );
      }


      observer?.disconnect();
    };

  }, [
    location.key,
    location.pathname,
    location.search,
    navigationType,
  ]);


  return null;
}


export default ScrollToTop;
