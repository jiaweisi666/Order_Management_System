const express = require("express");
const { readDatabase, updateDatabase } = require("../lib/dataStore");

const router = express.Router();

function buildTableView(unit) {
  return {
    ...unit,
    stateLabel: unit.state === "busy" ? "占用" : "空闲"
  };
}

router.get("/units", async (_req, res, next) => {
  try {
    const database = await readDatabase();
    const units = database.tables.map(buildTableView);

    res.json({
      ok: true,
      total: units.length,
      items: units
    });
  } catch (error) {
    next(error);
  }
});

router.patch("/units/:tableId/flip", async (req, res, next) => {
  try {
    let touched = false;

    const updated = await updateDatabase((database) => {
      database.tables = database.tables.map((unit) => {
        if (unit.id !== req.params.tableId) {
          return unit;
        }

        touched = true;
        return {
          ...unit,
          state: unit.state === "busy" ? "idle" : "busy"
        };
      });

      return database;
    });

    if (!touched) {
      return res.status(404).json({
        ok: false,
        message: "目标餐台不存在"
      });
    }

    res.json({
      ok: true,
      message: "餐台状态切换成功",
      items: updated.tables.map(buildTableView)
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
