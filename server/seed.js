const path = require("path");
const fs = require("fs");
const { sequelize, Category, User, Product, Order } = require("./src/models");

const mockData = JSON.parse(
  fs.readFileSync(path.join(__dirname, "./data/mockData.json"), "utf8")
);
const data = mockData.variantA;

async function seed() {
  try {
    await sequelize.sync({ force: true });
    console.log("Таблицы созданы");

    const categories = [];
    for (const c of data.categories) {
      const [cat] = await Category.findOrCreate({
        where: { id: c.id },
        defaults: { name: c.name },
      });
      categories.push(cat);
    }
    console.log(`Категории: ${categories.length}`);

    const users = [];
    for (const u of data.users) {
      const [user] = await User.findOrCreate({
        where: { id: u.id },
        defaults: {
          login: u.login,
          fullName: u.full_name,
          role: u.role_code,
        },
      });
      users.push(user);
    }
    console.log(`Пользователи: ${users.length}`);

    const products = [];
    for (const p of data.products) {
      const stock = p.variants.reduce((sum, v) => sum + v.quantity, 0);
      const [product] = await Product.findOrCreate({
        where: { id: p.id },
        defaults: {
          name: p.name,
          description: p.description,
          price: p.price,
          stock,
          image: p.image_name || null,
          manufacturer: p.manufacturer,
          composition: p.composition,
          categoryId: p.category_id,
        },
      });
      products.push(product);
    }
    console.log(`Товары: ${products.length}`);

    for (const o of data.orders) {
      const item = o.items[0];
      await Order.findOrCreate({
        where: { id: o.id },
        defaults: {
          userId: o.user_id,
          productId: item.product_id,
          quantity: item.quantity,
          totalPrice: item.unit_price * item.quantity,
          status: "completed",
        },
      });
    }
    console.log(`Заказы: ${data.orders.length}`);

    console.log("✓ Сид завершён");
    process.exit(0);
  } catch (err) {
    console.error("✗ Ошибка сида:", err);
    process.exit(1);
  }
}

seed();