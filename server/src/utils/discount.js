const { Op } = require("sequelize");
const { Order } = require("../models");

async function hasOrdersInPreviousMonth(productId) {
  const today = new Date();
  const prevMonthStart = new Date(today.getFullYear(), today.getMonth() - 1, 1);

  const count = await Order.count({
    where: {
      productId,
      status: { [Op.ne]: "cancelled" },
      createdAt: { [Op.gte]: prevMonthStart },
    },
  });
  return count > 0;
}

function calcDiscount(price, hasPrevOrders) {
  const discountPercent = hasPrevOrders ? 0 : 25;
  const finalPrice = Math.round(Number(price) * (1 - discountPercent / 100));
  return { discountPercent, finalPrice };
}

module.exports = { hasOrdersInPreviousMonth, calcDiscount };