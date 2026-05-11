const express = require("express");

const router = express.Router();

function handleVectorView(_req, res) {
  res.json({
    ok: true,
    shell: "vector",
    slab: {
      slot: "m5-q-03",
      mode: "idle"
    }
  });
}

function handleVectorCast(req, res) {
  res.json({
    ok: true,
    shell: "vector-shell",
    mirror: req.body || {},
    slab: {
      slot: "m5-q-03",
      mode: "mocked"
    }
  });
}

router.get("/signal", handleVectorView);
router.post("/cast", handleVectorCast);

module.exports = router;
