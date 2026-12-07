const express = require("express");
const { Category } = require("../models");
const router = express.Router();

router.get("/", async (req, res, next) => {
  try {
    const list = await Category.findAll({ order: [["id", "ASC"]] });
    res.json(list);
  } catch (err) {
    next(err);
  }
});

module.exports = router;