const express = require("express");
const userRoute = express.Router();
const {
  getUsers,
  postUser,
  putUser,
  deleteUser,
  getOneUser,
  signIn,
} = require("../Controllers/userController");
const isAuth = require("../Middleware/isAuth");
const isAutho = require("../Middleware/isAutho");

userRoute.get("/users", isAuth, isAutho(["admin"]), getUsers);
userRoute.get("/users/:id", isAuth, isAutho(["user", "org", "admin"]), getOneUser);
userRoute.post("/users", postUser);
userRoute.put("/users/:id", isAuth, isAutho(["user", "org", "admin"]), putUser);
userRoute.delete("/users/:id", isAuth, isAutho(["user", "org", "admin"]), deleteUser);
userRoute.post("/signIn", signIn);
module.exports = userRoute;
