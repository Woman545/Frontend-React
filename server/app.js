const express = require("express");
const cors = require("cors");
require("dotenv").config();

const { sequelize } = require("./src/models");
const authRoutes = require("./src/routes/auth");
const categoryRoutes = require("./src/routes/categories");
const productRoutes = require("./src/routes/products");
const orderRoutes = require("./src/routes/orders");


const app = express();
app.use(cors());
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/products", productRoutes);
app.use("/api/orders", orderRoutes);

app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ error: err.message || "Внутренняя ошибка сервера" });
});

const PORT = process.env.PORT || 3000;

sequelize
  .authenticate()
  .then(() => {
    console.log("✓ База данных подключена");
    app.listen(PORT, () => console.log(`✓ Сервер запущен на http://localhost:${PORT}`));
  })
  .catch((err) => {
    console.error("✗ Не удалось подключиться к БД:", err.message);
    process.exit(1);
  });