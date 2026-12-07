import { useState } from "react";

export default function LoginPage({ onLogin, onBack }) {
  const [login, setLogin] = useState("");

  const handleSubmit = (event) => {
    event.preventDefault();
    onLogin(login);
  };

  return (
    <div className="panel login-box">
      <div className="page-bar">
        <h1>Авторизация</h1>
        <button type="button" className="btn" onClick={onBack}>
          ← Назад
        </button>
      </div>
      <p className="product-meta">
        Пароль не требуется. Доступные логины: client1, manager1, admin1.
      </p>
      <form onSubmit={handleSubmit}>
        <label htmlFor="login-input">
          <strong>Логин пользователя:</strong>
        </label>
        <input
          id="login-input"
          className="input"
          value={login}
          onChange={(event) => setLogin(event.target.value)}
          placeholder="Например: client1"
        />
        <button type="submit" className="btn btn-primary">
          Войти
        </button>
      </form>
    </div>
  );
}