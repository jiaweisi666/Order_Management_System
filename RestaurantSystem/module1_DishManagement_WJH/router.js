const express = require("express");
const { readDatabase, updateDatabase } = require("../lib/dataStore");

const router = express.Router();

function buildDishView(record) {
  return {
    ...record,
    price: Number(record.price),
    stock: Number(record.stock)
  };
}

function validateDishPayload(source) {
  const payload = {
    name: String(source.name || "").trim(),
    category: String(source.category || "").trim(),
    price: Number(source.price),
    stock: Number(source.stock),
    status: String(source.status || "").trim() || "上架",
    description: String(source.description || "").trim()
  };

  if (!payload.name) {
    return { ok: false, message: "菜品名称不能为空" };
  }

  if (!payload.category) {
    return { ok: false, message: "菜品分类不能为空" };
  }

  if (!Number.isFinite(payload.price) || payload.price < 0) {
    return { ok: false, message: "价格必须是大于等于 0 的数字" };
  }

  if (!Number.isInteger(payload.stock) || payload.stock < 0) {
    return { ok: false, message: "库存必须是大于等于 0 的整数" };
  }

  return { ok: true, payload };
}

function createDishId() {
  return "dish_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

router.get("/items", async (_req, res, next) => {
  try {
    const database = await readDatabase();
    const dishes = database.dishes.map(buildDishView);

    res.json({
      ok: true,
      total: dishes.length,
      items: dishes
    });
  } catch (error) {
    next(error);
  }
});

router.post("/items", async (req, res, next) => {
  try {
    const checked = validateDishPayload(req.body || {});
    if (!checked.ok) {
      return res.status(400).json(checked);
    }

    const updated = await updateDatabase((database) => {
      const freshRecord = {
        id: createDishId(),
        ...checked.payload
      };
      database.dishes.unshift(freshRecord);
      return database;
    });

    res.status(201).json({
      ok: true,
      message: "菜品创建成功",
      items: updated.dishes.map(buildDishView)
    });
  } catch (error) {
    next(error);
  }
});

router.put("/items/:dishId", async (req, res, next) => {
  try {
    const checked = validateDishPayload(req.body || {});
    if (!checked.ok) {
      return res.status(400).json(checked);
    }

    let touched = false;
    const updated = await updateDatabase((database) => {
      database.dishes = database.dishes.map((record) => {
        if (record.id !== req.params.dishId) {
          return record;
        }

        touched = true;
        return {
          ...record,
          ...checked.payload
        };
      });
      return database;
    });

    if (!touched) {
      return res.status(404).json({
        ok: false,
        message: "目标菜品不存在"
      });
    }

    res.json({
      ok: true,
      message: "菜品更新成功",
      items: updated.dishes.map(buildDishView)
    });
  } catch (error) {
    next(error);
  }
});

router.delete("/items/:dishId", async (req, res, next) => {
  try {
    let touched = false;
    const updated = await updateDatabase((database) => {
      const before = database.dishes.length;
      database.dishes = database.dishes.filter((record) => record.id !== req.params.dishId);
      touched = before !== database.dishes.length;
      return database;
    });

    if (!touched) {
      return res.status(404).json({
        ok: false,
        message: "目标菜品不存在"
      });
    }

    res.json({
      ok: true,
      message: "菜品删除成功",
      items: updated.dishes.map(buildDishView)
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
