import { useEffect, useState } from "react";
import rawMockData from "./data/mockData.json";
import { deductStock, returnStock, formatDate } from "./utils/catalogLogic";
import Header from "./components/Header";
import NoticeBanner from "./components/NoticeBanner";
import LoginPage from "./pages/LoginPage";
import CatalogPage from "./pages/CatalogPage";
import ProductDetailPage from "./pages/ProductDetailPage";
import OrdersPage from "./pages/OrdersPage";

const ACTIVE_VARIANT = "variantA";
const STORAGE_KEY = `pr_de_state_${ACTIVE_VARIANT}`;

const initialDataset = rawMockData[ACTIVE_VARIANT];
const COMPANY_NAME = initialDataset.companyName;

const PAGE_TITLES = {
  catalog: `${COMPANY_NAME} — ${initialDataset.catalogTitle}`,
  detail: `${COMPANY_NAME} — Карточка товара`,
  login: `${COMPANY_NAME} — Авторизация`,
  orders: `${COMPANY_NAME} — Управление заказами`,
};

function loadInitialState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      return JSON.parse(saved);
    }
  } catch {
    // Повреждённые данные в localStorage — стартуем с mockData.json
  }

  return {
    products: initialDataset.products,
    orders: initialDataset.orders,
  };
}

export default function App() {
  const [initialState] = useState(loadInitialState);

  const [products, setProducts] = useState(initialState.products);
  const [orders, setOrders] = useState(initialState.orders);
  const users = initialDataset.users;
  const categories = initialDataset.categories;

  const [user, setUser] = useState(null);

  const [screen, setScreen] = useState("catalog");
  const [prevScreen, setPrevScreen] = useState("catalog");
  const [selectedProductId, setSelectedProductId] = useState(null);

  const [search, setSearch] = useState("");
  const [categoryId, setCategoryId] = useState("all");
  const [sortBy, setSortBy] = useState("");

  const [draftItems, setDraftItems] = useState([]);
  const [notice, setNotice] = useState(null);

  useEffect(() => {
    document.title = PAGE_TITLES[screen] || COMPANY_NAME;
  }, [screen]);

  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ products, orders })
    );
  }, [products, orders]);

  const navigateTo = (nextScreen) => {
    setPrevScreen(screen);
    setScreen(nextScreen);
  };

  const handleBack = () => {
    if (prevScreen && prevScreen !== screen) {
      setScreen(prevScreen);
    } else {
      setScreen("catalog");
    }
  };

  const handleLogin = (loginValue) => {
    const cleanedLogin = loginValue.trim();
    if (!cleanedLogin) {
      setNotice({
        type: "error",
        title: "Ошибка авторизации",
        message: "Введите логин пользователя.",
      });
      return;
    }

    const foundUser = users.find((item) => item.login === cleanedLogin);
    if (!foundUser) {
      setNotice({
        type: "error",
        title: "Ошибка авторизации",
        message: "Пользователь с таким логином не найден.",
      });
      return;
    }

    setUser(foundUser);
    setScreen("catalog");
    setNotice({
      type: "info",
      title: "Вход выполнен",
      message: `Добро пожаловать, ${foundUser.full_name} (${foundUser.role_name}).`,
    });
  };

  const handleLogout = () => {
    setUser(null);
    setDraftItems([]);
    setSearch("");
    setCategoryId("all");
    setSortBy("");
    setScreen("catalog");
  };

  const createOrder = (items, owner) => {
    const nextOrderId =
      orders.length > 0
        ? Math.max(...orders.map((order) => order.id)) + 1
        : 1;

    const newOrder = {
      id: nextOrderId,
      user_id: owner.id,
      client_full_name: owner.full_name,
      order_date: formatDate(new Date()),
      items: items.map((item, index) => ({
        id: Date.now() + index,
        variant_id: item.variant_id,
        product_id: item.product_id,
        product_name: item.product_name,
        manufacturer_name: item.manufacturer_name,
        size: item.size,
        quantity: item.quantity,
        unit_price: item.unit_price,
      })),
    };

    setProducts((prev) => deductStock(prev, items));
    setOrders((prev) => [newOrder, ...prev]);
    return newOrder;
  };

  const handleConfirmOrder = () => {
    if (!user || draftItems.length === 0) {
      return;
    }
    const order = createOrder(draftItems, user);
    setDraftItems([]);
    setScreen("catalog");
    setNotice({
      type: "info",
      title: "Заказ оформлен",
      message: `Заказ №${order.id} сохранён, остатки пересчитаны.`,
    });
  };

  const handleCancelOrder = () => {
    setDraftItems([]);
    setNotice({
      type: "warning",
      title: "Заказ отменён",
      message: "Черновик заказа очищен.",
    });
  };

  const handleCreateOrderByManager = (items, clientUser) => {
    const order = createOrder(items, clientUser);
    setNotice({
      type: "info",
      title: "Заказ создан",
      message: `Заказ №${order.id} на ${clientUser.full_name} оформлен.`,
    });
  };

  const handleDeleteOrder = (orderId) => {
    const order = orders.find((o) => o.id === orderId);
    if (!order) {
      return;
    }
    setProducts((prev) => returnStock(prev, order.items));
    setOrders((prev) => prev.filter((o) => o.id !== orderId));
    setNotice({
      type: "info",
      title: "Заказ удалён",
      message: `Заказ №${orderId} удалён, остатки возвращены.`,
    });
  };

  const handleDeleteOrderItem = (orderId, itemId) => {
    const order = orders.find((o) => o.id === orderId);
    if (!order) {
      return;
    }
    const item = order.items.find((i) => i.id === itemId);
    if (!item) {
      return;
    }
    setProducts((prev) => returnStock(prev, [item]));
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? { ...o, items: o.items.filter((i) => i.id !== itemId) }
          : o
      )
    );
  };

  const handleUpdateOrderDate = (orderId, newDate) => {
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId ? { ...o, order_date: newDate } : o
      )
    );
  };

  const canManageOrders =
    user !== null &&
    (user.role_code === "manager" || user.role_code === "admin");

  const selectedProduct = products.find((p) => p.id === selectedProductId);

  return (
    <div>
      <Header
        companyName={COMPANY_NAME}
        user={user}
        canManageOrders={canManageOrders}
        onLogoClick={() => navigateTo("catalog")}
        onOrdersClick={() => navigateTo("orders")}
        onLoginClick={() => navigateTo("login")}
        onLogout={handleLogout}
      />

      <main className="container">
        <NoticeBanner notice={notice} onClose={() => setNotice(null)} />

        {screen === "login" && (
          <LoginPage onLogin={handleLogin} onBack={handleBack} />
        )}

        {screen === "catalog" && (
          <CatalogPage
            products={products}
            categories={categories}
            orders={orders}
            user={user}
            catalogTitle={initialDataset.catalogTitle}
            search={search}
            categoryId={categoryId}
            sortBy={sortBy}
            onSearchChange={setSearch}
            onCategoryChange={setCategoryId}
            onSortChange={setSortBy}
            onSelectProduct={(id) => {
              setSelectedProductId(id);
              navigateTo("detail");
            }}
          />
        )}

        {screen === "detail" && (
          <ProductDetailPage
            product={selectedProduct}
            categories={categories}
            orders={orders}
            user={user}
            draftItems={draftItems}
            onAddItem={(item) =>
              setDraftItems((prev) => [...prev, item])
            }
            onRemoveItem={(index) =>
              setDraftItems((prev) => prev.filter((_, i) => i !== index))
            }
            onConfirm={handleConfirmOrder}
            onCancel={handleCancelOrder}
            onBack={handleBack}
          />
        )}

        {screen === "orders" && canManageOrders && (
          <OrdersPage
            orders={orders}
            products={products}
            categories={categories}
            users={users}
            user={user}
            onCreateOrder={handleCreateOrderByManager}
            onDeleteOrder={handleDeleteOrder}
            onDeleteItem={handleDeleteOrderItem}
            onUpdateDate={handleUpdateOrderDate}
            onBack={handleBack}
          />
        )}
      </main>
    </div>
  );
}