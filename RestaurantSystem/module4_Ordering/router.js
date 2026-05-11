const express = require("express");

const router = express.Router();

function handleShardPeek(_req, res) {
  res.json({
    ok: true,
    node: "omega",
    payload: {
      mark: "standby",
      cue: "m4-r-02"
    }
  });
}

function handleShardPush(req, res) {
  res.json({
    ok: true,
    node: "omega-node",
    shadow: req.body || {},
    payload: {
      mark: "mocked",
      cue: "ring-b"
    }
  });
}

router.get("/glance", handleShardPeek);
router.post("/weave", handleShardPush);

module.exports = router;
