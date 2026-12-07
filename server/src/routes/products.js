const express = require("express");
const { Op } = require("sequelize");
const { Product, Category } = require("../models");
const { hasOrdersInPreviousMonth, calcDiscount } = require("../utils/discount");
const router = express.Router();

router.get("/", async (req, res, next) => {
  try {
    const { search, categoryId, sort } = req.query;

    const where = {};
    if (search) {
      where[Op.or] = [
        { name: { [Op.iLike]: `%${search}%` } },
        { description: { [Op.iLike]: `%${search}%` } },
      ];
    }
    if (categoryId) {
      where.categoryId = Number(categoryId);
    }

    const order = [];
    if (sort === "price_asc") order.push(["price", "ASC"]);
    if (sort === "price_desc") order.push(["price", "DESC"]);

    const products = await Product.findAll({
      where,
      include: [{ model: Category, attributes: ["id", "name"] }],
      order,
    });

    const enriched = await Promise.all(
      products.map(async (p) => {
        const hasPrev = await hasOrdersInPreviousMonth(p.id);
        const { discountPercent, finalPrice } = calcDiscount(p.price, hasPrev);
        return {
          ...p.toJSON(),
          discountPercent,
          finalPrice,
        };
      })
    );

    res.json(enriched);
  } catch (err) {
    next(err);
  }
});

router.get("/:id", async (req, res, next) => {
  try {
    const product = await Product.findByPk(req.params.id, {
      include: [{ model: Category, attributes: ["id", "name"] }],
    });
    if (!product) {
      return res.status(404).json({ error: "Товар не найден" });
    }
    const hasPrev = await hasOrdersInPreviousMonth(product.id);
    const { discountPercent, finalPrice } = calcDiscount(product.price, hasPrev);
    res.json({ ...product.toJSON(), discountPercent, finalPrice });
  } catch (err) {
    next(err);
  }
});

module.exports = router;