const express = require("express");
const cors = require("cors");
const rateLimit = require("express-rate-limit");
const aiController = require("../controllers/aiController");
const ApiError = require("../utils/ApiError");

const router = express.Router();

const limiter = rateLimit({
	windowMs: 10 * 60 * 1000,
	limit: 20,
	keyGenerator: (req) => String(req.headers["x-forwarded-for"] || req.ip).split(",")[0],
	handler: (req, res, next) => next(new ApiError(429, "Too many questions, try again in a few minutes")),
});

router.use(cors({ origin: process.env.CLIENT_URL || "*" }));
router.use(express.json({ limit: "10kb" }));
router.post("/chat", limiter, aiController.chat);
router.get("/history/:sessionId", aiController.history);

module.exports = router;
