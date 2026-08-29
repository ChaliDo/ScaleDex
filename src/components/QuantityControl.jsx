import {
  normalizeCollectionQuantity,
} from "../services/quantityService";


export default function QuantityControl({
  quantity,
  minQuantity = 0,
  saving = false,
  isTurkish = false,
  onDecrease,
  onIncrease,
}) {
  const normalizedQuantity =
    normalizeCollectionQuantity(
      quantity,
      0
    );


  const normalizedMinQuantity =
    normalizeCollectionQuantity(
      minQuantity,
      0
    );


  return (
    <div
      className="collection-quantity-control"
      aria-label={
        isTurkish
          ? "Koleksiyon adedi"
          : "Collection quantity"
      }
    >
      <button
        type="button"
        className="collection-quantity-button"
        onClick={
          onDecrease
        }
        disabled={
          saving ||
          normalizedQuantity <=
            normalizedMinQuantity
        }
        aria-label={
          isTurkish
            ? "Adedi azalt"
            : "Decrease quantity"
        }
      >
        −
      </button>

      <span className="collection-quantity-value">
        ×{normalizedQuantity}
      </span>

      <button
        type="button"
        className="collection-quantity-button"
        onClick={
          onIncrease
        }
        disabled={
          saving
        }
        aria-label={
          isTurkish
            ? "Adedi artır"
            : "Increase quantity"
        }
      >
        +
      </button>
    </div>
  );
}
