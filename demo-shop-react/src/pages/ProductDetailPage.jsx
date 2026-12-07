import { useState } from "react";
import { enrichProduct, validateQuantity } from "../utils/catalogLogic";

export default function ProductDetailPage({
  product,
  categories,
  orders,
  user,
  draftItems,
  onAddItem,
  onRemoveItem,
  onConfirm,
  onCancel,
  onBack,
}) {
  const [variantId, setVariantId] = useState(null);
  const [quantity, setQuantity] = useState("1");
  const [fieldError, setFieldError] = useState("");

  if (!product) {
    return (
      <div className="panel">
        <div className="page-bar">
          <h1>Карточка товара</h1>
          <button type="button" className="btn" onClick={onBack}>
            ← Назад
          </button>
        </div>
        <div className="alert alert-error">Товар не найден.</div>
      </div>
    );
  }

  const enriched = enrichProduct(product, categories, orders);

  const selectedVariant =
    product.variants.find((v) => String(v.id) === String(variantId)) || null;

  const orderedByVariant = (vid) =>
    draftItems
      .filter((i) => i.variant_id === vid)
      .reduce((sum, i) => sum + i.quantity, 0);

  const availableFor = (variant) =>
    variant.quantity - orderedByVariant(variant.id);

  const handleQuantityChange = (event) => {
    const raw = event.target.value;
    if (raw === "") {
      setQuantity("");
      setFieldError("");
      return;
    }
    const max = selectedVariant ? availableFor(selectedVariant) : 0;
    const message = validateQuantity(raw, max);
    setFieldError(message);
    if (!message) {
      setQuantity(raw);
    }
  };

  const handleAdd = () => {
    if (!selectedVariant) {
      setFieldError("Выберите доступный вариант.");
      return;
    }
    const qty = Number(quantity);
    const max = availableFor(selectedVariant);
    const message = validateQuantity(String(qty), max);
    if (message) {
      setFieldError(message);
      return;
    }
    onAddItem({
      variant_id: selectedVariant.id,
      product_id: product.id,
      product_name: product.name,
      manufacturer_name: product.manufacturer,
      size: selectedVariant.size,
      quantity: qty,
      unit_price: enriched.discountedPrice,
    });
    setQuantity("1");
    setFieldError("");
  };

  const draftTotal = draftItems.reduce(
    (sum, i) => sum + i.quantity * i.unit_price,
    0
  );

  return (
    <div>
      <div className="page-bar">
        <h1>
          {product.manufacturer} | {product.name}
        </h1>
        <button type="button" className="btn" onClick={onBack}>
          ← Назад
        </button>
      </div>

      <div className="panel detail-grid">
        <img
          className="product-thumb"
          src={
            product.image_name
              ? `/images/${product.image_name}`
              : "/picture.png"
          }
          alt={product.name}
          onError={(event) => {
            event.currentTarget.onerror = null;
            event.currentTarget.src = "/picture.png";
          }}
        />
        <div>
          <p className="product-meta">Категория: {enriched.categoryName}</p>
          <p className="product-meta">Описание: {product.description}</p>
          <p className="product-meta">Состав: {product.composition}</p>
          <p className="product-meta">
            Остаток: {enriched.stockLabel} (всего {enriched.totalStock} шт.)
          </p>
          <div className="price-box">
            {enriched.discountPercent > 0 && (
              <span className="price-old">{product.price} ₽</span>
            )}
            <span className="price-current">{enriched.discountedPrice} ₽</span>
            {enriched.discountPercent > 0 && (
              <span className="price-discount">
                Скидка −{enriched.discountPercent}%
              </span>
            )}
          </div>
        </div>
      </div>

      {!user ? (
        <div className="alert alert-info">
          Оформить заказ может только авторизованный пользователь.
        </div>
      ) : (
        <div className="panel">
          <h2>Выбор варианта и количества</h2>
          <div className="variants-row">
            {product.variants.map((variant) => {
              const available = availableFor(variant);
              const disabled = variant.quantity === 0 || available <= 0;
              const active = String(variantId) === String(variant.id);
              return (
                <button
                  key={variant.id}
                  type="button"
                  className={active ? "variant-btn variant-active" : "variant-btn"}
                  disabled={disabled}
                  onClick={() => {
                    setVariantId(variant.id);
                    setFieldError("");
                  }}
                >
                  {variant.size} ({available} шт.)
                </button>
              );
            })}
          </div>

          <div className="qty-row">
            <label htmlFor="qty-input">
              <strong>Количество:</strong>
            </label>
            <input
              id="qty-input"
              className="input qty-input"
              value={quantity}
              onChange={handleQuantityChange}
              inputMode="numeric"
            />
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleAdd}
            >
              Добавить в заказ
            </button>
          </div>
          {fieldError && <p className="field-error">{fieldError}</p>}

          {draftItems.length > 0 && (
            <table className="orders-table">
              <thead>
                <tr>
                  <th>Позиция</th>
                  <th>Параметр</th>
                  <th>Кол-во</th>
                  <th>Цена</th>
                  <th>Сумма</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {draftItems.map((item, index) => (
                  <tr key={`${item.variant_id}-${index}`}>
                    <td>
                      {item.manufacturer_name} | {item.product_name}
                    </td>
                    <td>{item.size}</td>
                    <td>{item.quantity}</td>
                    <td>{item.unit_price} ₽</td>
                    <td>{item.quantity * item.unit_price} ₽</td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-danger"
                        onClick={() => onRemoveItem(index)}
                      >
                        Убрать
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          <div className="actions-row">
            <strong>Итого: {draftTotal} ₽</strong>
            <button
              type="button"
              className="btn btn-primary"
              disabled={draftItems.length === 0}
              onClick={onConfirm}
            >
              Подтвердить заказ
            </button>
            <button
              type="button"
              className="btn btn-danger"
              disabled={draftItems.length === 0}
              onClick={onCancel}
            >
              Отменить заказ
            </button>
          </div>
        </div>
      )}
    </div>
  );
}