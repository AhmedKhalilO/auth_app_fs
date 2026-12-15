const express = require("express");
const authRoute = express.Router();
const authController = require("../controllers/authController");

authRoute.route("/register").post(authController.register);
authRoute.route("/login").post(authController.login);

module.exports = authRoute;