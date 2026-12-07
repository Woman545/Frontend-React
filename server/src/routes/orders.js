const express = require("express");
const { sequelize, Order, Product, User } = require("../models");
const { hasOrdersInPreviousMonth, calcDiscount } = require("../utils/discount");
const { requireAuth } = require("../middleware/auth");
const router = express.Router();

router.get("/", requireAuth, async (req, res, next) => {
  try {
    const where = {};
    if (req.user.role === "client") {
      where.userId = req.user.id;
    }
    const orders = await Order.findAll({
      where,
      include: [
        { model: User, attributes: ["id", "login", "fullName", "role"] },
        { model: Product, attributes: ["id", "name", "price"] },
      ],
      order: [["id", "DESC"]],
    });
    res.json(orders);
  } catch (err) {
    next(err);
  }
});

router.post("/", requireAuth, async (req, res, next) => {
  try {
    const { productId, quantity } = req.body;
    if (!productId || !quantity) {
      return res.status(400).json({ error: "productId и quantity обязательны" });
    }
    const qty = Number(quantity);
    if (!Number.isInteger(qty) || qty < 1) {
      return res.status(400).json({ error: "quantity должно быть целым >= 1" });
    }

    const product = await Product.findByPk(productId);
    if (!product) {
      return res.status(400).json({ error: "Товар не найден" });
    }
    if (product.stock < qty) {
      return res.status(400).json({ error: "Недостаточно товара на складе" });
    }

    const hasPrev = await hasOrdersInPreviousMonth(product.id);
    const { finalPrice } = calcDiscount(product.price, hasPrev);
    const totalPrice = finalPrice * qty;

    const result = await sequelize.transaction(async (t) => {
      const order = await Order.create(
        {
          userId: req.user.id,
          productId,
          quantity: qty,
          totalPrice,
          status: "new",
        },
        { transaction: t }
      );
      await product.decrement("stock", { by: qty, transaction: t });
      return order;
    });

    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
});

router.patch("/:id", requireAuth, async (req, res, next) => {
  try {
    const order = await Order.findByPk(req.params.id);
    if (!order) {
      return res.status(404).json({ error: "Заказ не найден" });
    }

    const { status } = req.body;
    if (!status || !["new", "completed", "cancelled"].includes(status)) {
      return res.status(400).json({ error: "Некорректный статус" });
    }

    if (status === "cancelled" && order.status !== "cancelled") {
      await sequelize.transaction(async (t) => {
        await order.update({ status: "cancelled" }, { transaction: t });
        await Product.increment("stock", {
          by: order.quantity,
          where: { id: order.productId },
          transaction: t,
        });
      });
      return res.json(order);
    }

    if (status === "cancelled" && order.status === "cancelled") {
      return res.status(400).json({ error: "Заказ уже отменён" });
    }

    await order.update({ status });
    res.json(order);
  } catch (err) {
    next(err);
  }
});

router.delete("/:id", requireAuth, async (req, res, next) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({ error: "Недостаточно прав" });
    }

    const order = await Order.findByPk(req.params.id);
    if (!order) {
      return res.status(404).json({ error: "Заказ не найден" });
    }
    await sequelize.transaction(async (t) => {
      await Product.increment("stock", {
        by: order.quantity,
        where: { id: order.productId },
        transaction: t,
      });
      await order.destroy({ transaction: t });
    });
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});

module.exports = router;