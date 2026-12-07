export default function Header({
  companyName,
  user,
  canManageOrders,
  onLogoClick,
  onOrdersClick,
  onLoginClick,
  onLogout,
}) {
  return (
    <header className="app-header">
      <div className="brand" onClick={onLogoClick}>
        <img src="/logo.png" alt="Логотип" />
        <div>
          <div className="brand-title">{companyName}</div>
          <div className="brand-subtitle">Система оформления заказов</div>
        </div>
      </div>

      <div className="header-actions">
        {canManageOrders && (
          <button type="button" className="btn" onClick={onOrdersClick}>
            Заказы
          </button>
        )}

        {user ? (
          <>
            <div className="user-badge">
              <div className="user-fio">{user.full_name}</div>
              <div className="user-role">{user.role_name}</div>
            </div>
            <button type="button" className="btn" onClick={onLogout}>
              Выйти
            </button>
          </>
        ) : (
          <button type="button" className="btn btn-primary" onClick={onLoginClick}>
            Войти
          </button>
        )}
      </div>
    </header>
  );
}