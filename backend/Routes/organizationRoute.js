const express = require("express");
const organizationRoute = express.Router();
const {
  getOrganizations,
  getOneOrganization,
  postOrganization,
  putOrganization,
  putOrganizationStatus,
  deleteOrganization,
} = require("../Controllers/organizationController");
const isAuth = require("../Middleware/isAuth");
const isAutho = require("../Middleware/isAutho");

organizationRoute.get("/organizations", getOrganizations);
organizationRoute.get("/organizations/:id", getOneOrganization);
organizationRoute.post("/organizations", postOrganization);
organizationRoute.put("/organizations/:id", isAuth, isAutho(["org", "admin"]), putOrganization);
organizationRoute.put("/organizations/:id/status", isAuth, isAutho(["admin"]), putOrganizationStatus);
organizationRoute.delete("/organizations/:id", isAuth, isAutho(["admin"]), deleteOrganization);
module.exports = organizationRoute;
