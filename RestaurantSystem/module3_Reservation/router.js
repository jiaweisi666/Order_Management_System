const express = require("express");

const router = express.Router();

function handleStreamReq(_req, res) {
  res.json({
    ok: true,
    channel: "alpha",
    packet: {
      stage: "queued",
      token: "m3-x-01"
    }
  });
}

function handleEchoFlux(req, res) {
  res.json({
    ok: true,
    route: "alpha-process",
    input: req.body || {},
    packet: {
      state: "mocked",
      branch: "lane-a"
    }
  });
}

router.get("/pulse", handleStreamReq);
router.post("/drift", handleEchoFlux);

module.exports = router;
