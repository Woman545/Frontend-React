export function hasOrdersInPreviousMonth(productId, orders, today = new Date()) {
  const prevMonthDate = new Date(today.getFullYear(), today.getMonth() - 1, 1);
  const targetYear = prevMonthDate.getFullYear();
  const targetMonth = prevMonthDate.getMonth();

  return orders.some((order) => {
    const orderDate = new Date(order.order_date);
    const samePrevMonth =
      orderDate.getFullYear() === targetYear &&
      orderDate.getMonth() === targetMonth;
    if (!samePrevMonth) {
      return false;
    }
    return order.items.some((item) => item.product_id === productId);
  });
}

export function enrichProduct(product, categories, orders) {
  const totalStock = product.variants.reduce((sum, v) => sum + v.quantity, 0);
  const hasPrevOrders = hasOrdersInPreviousMonth(product.id, orders);
  const discountPercent = hasPrevOrders ? 0 : 25;
  const discountedPrice = Math.round(product.price * (1 - discountPercent / 100));
  const category = categories.find((c) => c.id === product.category_id);

  return {
    ...product,
    categoryName: category ? category.name : "Без категории",
    totalStock,
    stockLabel: totalStock > 5 ? "много" : "мало",
    isLowStock: totalStock <= 3,
    discountPercent,
    discountedPrice,
  };
}

export function formatDate(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function validateQuantity(raw, maxAvailable) {
  if (!/^\d*$/.test(raw)) {
    return "Введите целое положительное число.";
  }
  const num = Number(raw);
  if (num <= 0) {
    return "Количество должно быть больше нуля.";
  }
  if (num > maxAvailable) {
    return `Доступно не более ${maxAvailable} шт.`;
  }
  return "";
}

export function deductStock(products, items) {
  return products.map((product) => {
    const affected = items.filter((i) => i.product_id === product.id);
    if (affected.length === 0) {
      return product;
    }
    const newVariants = product.variants.map((variant) => {
      const ordered = affected.find((i) => i.variant_id === variant.id);
      if (!ordered) {
        return variant;
      }
      return { ...variant, quantity: variant.quantity - ordered.quantity };
    });
    return { ...product, variants: newVariants };
  });
}

export function returnStock(products, items) {
  return products.map((product) => {
    const affected = items.filter((i) => i.product_id === product.id);
    if (affected.length === 0) {
      return product;
    }
    const newVariants = product.variants.map((variant) => {
      const returned = affected.find((i) => i.variant_id === variant.id);
      if (!returned) {
        return variant;
      }
      return { ...variant, quantity: variant.quantity + returned.quantity };
    });
    return { ...product, variants: newVariants };
  });
}