const express = require("express");
const settingRoute = express.Router();
const { getSettings, putSettings } = require("../Controllers/settingController");
const isAuth = require("../Middleware/isAuth");
const isAutho = require("../Middleware/isAutho");

settingRoute.get("/settings", getSettings);
settingRoute.put("/settings", isAuth, isAutho(["admin"]), putSettings);
module.exports = settingRoute;
