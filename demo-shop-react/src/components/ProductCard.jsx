export default function ProductCard({ product, onSelect }) {
  const imgSrc = product.image_name
    ? `/images/${product.image_name}`
    : "/picture.png";

  const cardClass = product.isLowStock
    ? "product-card card-low-stock"
    : "product-card";

  const handleImageError = (event) => {
    event.currentTarget.onerror = null;
    event.currentTarget.src = "/picture.png";
  };

  return (
    <article className={cardClass} onClick={() => onSelect(product.id)}>
      <img
        className="product-thumb"
        src={imgSrc}
        alt={product.name}
        onError={handleImageError}
      />
      <div>
        <h3 className="product-title">
          {product.manufacturer} | {product.name}
        </h3>
        <p className="product-meta">Категория: {product.categoryName}</p>
        <p className="product-meta">
          Количество: {product.stockLabel} (всего {product.totalStock})
        </p>
        <p className="product-meta">Состав: {product.composition}</p>
      </div>
      <div className="price-box">
        {product.discountPercent > 0 && (
          <span className="price-old">{product.price} ₽</span>
        )}
        <span className="price-current">{product.discountedPrice} ₽</span>
        {product.discountPercent > 0 && (
          <span className="price-discount">Скидка −{product.discountPercent}%</span>
        )}
      </div>
    </article>
  );
}