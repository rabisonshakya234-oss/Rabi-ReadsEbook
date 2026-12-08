// Start the backend with "node ai-server.js". It runs your unchanged app.js and adds /api/ai in front.
require("./config/env");
const http = require("http");
const express = require("express");
const aiRoutes = require("./routes/aiRoutes");
const { errorHandler } = require("./utils/errorHandler");

const createServer = http.createServer;
http.createServer = (app) => {
	const root = express();
	root.use("/api/ai", aiRoutes, errorHandler);
	root.use(app);
	return createServer.call(http, root);
};

require("./app");
