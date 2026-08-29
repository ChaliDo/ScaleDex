/* =========================================================
   COLLECTION QUANTITY RULES

   Single source of truth for quantity behavior across sets,
   figures and packages.

   Rules:
   - 0 = not directly owned
   - >= 1 = directly owned
   - legacy owned records without quantity = 1
   - inherited quantity is displayed, but only direct quantity
     is written when +/- is used
========================================================= */

export function normalizeCollectionQuantity(
  value,
  fallback = 0
) {
  const numeric =
    Number(
      value
    );


  if (
    !Number.isFinite(
      numeric
    )
  ) {
    return Math.max(
      Math.floor(
        Number(
          fallback
        ) ||
        0
      ),
      0
    );
  }


  return Math.max(
    Math.floor(
      numeric
    ),
    0
  );
}


export function resolveCollectionQuantity({
  quantity,
  owned = false,
  inheritedQuantity = 0,
} = {}) {
  const storedDirectQuantity =
    normalizeCollectionQuantity(
      quantity,
      0
    );


  const directQuantity =
    storedDirectQuantity > 0
      ? storedDirectQuantity
      : owned
        ? 1
        : 0;


  const normalizedInheritedQuantity =
    normalizeCollectionQuantity(
      inheritedQuantity,
      0
    );


  const totalQuantity =
    directQuantity +
    normalizedInheritedQuantity;


  return {
    directQuantity,

    inheritedQuantity:
      normalizedInheritedQuantity,

    totalQuantity,

    directlyOwned:
      directQuantity > 0,

    owned:
      totalQuantity > 0,
  };
}


export function getNextDirectQuantity({
  directQuantity,
  delta,
} = {}) {
  const current =
    normalizeCollectionQuantity(
      directQuantity,
      0
    );


  const numericDelta =
    Number(
      delta
    );


  if (
    !Number.isFinite(
      numericDelta
    )
  ) {
    return current;
  }


  return Math.max(
    current +
      Math.trunc(
        numericDelta
      ),
    0
  );
}
