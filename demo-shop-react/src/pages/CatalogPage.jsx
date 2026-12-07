import { enrichProduct } from "../utils/catalogLogic";
import ProductCard from "../components/ProductCard";

export default function CatalogPage({
  products,
  categories,
  orders,
  user,
  catalogTitle,
  search,
  categoryId,
  sortBy,
  onSearchChange,
  onCategoryChange,
  onSortChange,
  onSelectProduct,
}) {
  const enrichedProducts = products.map((item) =>
    enrichProduct(item, categories, orders)
  );

  const visibleProducts = enrichedProducts
    .filter((item) => {
      if (categoryId !== "all" && String(item.category_id) !== categoryId) {
        return false;
      }
      const query = search.trim().toLowerCase();
      if (!query) {
        return true;
      }
      return (
        item.name.toLowerCase().includes(query) ||
        item.description.toLowerCase().includes(query)
      );
    })
    .sort((a, b) => {
      if (sortBy === "price_asc") {
        return a.discountedPrice - b.discountedPrice;
      }
      if (sortBy === "price_desc") {
        return b.discountedPrice - a.discountedPrice;
      }
      return 0;
    });

  return (
    <div>
      <div className="page-bar">
        <h1>{catalogTitle}</h1>
      </div>

      {user ? (
        <div className="panel toolbar">
          <input
            className="input"
            placeholder="Поиск по названию и описанию..."
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
          />
          <select
            className="input"
            value={categoryId}
            onChange={(event) => onCategoryChange(event.target.value)}
          >
            <option value="all">Все категории</option>
            {categories.map((c) => (
              <option key={c.id} value={String(c.id)}>
                {c.name}
              </option>
            ))}
          </select>
          <select
            className="input"
            value={sortBy}
            onChange={(event) => onSortChange(event.target.value)}
          >
            <option value="">Сортировка: по умолчанию</option>
            <option value="price_asc">Цена: по возрастанию</option>
            <option value="price_desc">Цена: по убыванию</option>
          </select>
        </div>
      ) : (
        <div className="alert alert-info">
          Каталог доступен в гостевом режиме. Войдите, чтобы использовать
          поиск, фильтры и оформление заказов.
        </div>
      )}

      {visibleProducts.length === 0 ? (
        <div className="panel">По заданным условиям товары не найдены.</div>
      ) : (
        <div className="catalog-list">
          {visibleProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onSelect={onSelectProduct}
            />
          ))}
        </div>
      )}
    </div>
  );
}