const express = require("express");
const authRoute = express.Router();
const authController = require("../controllers/authController")

authRoute.route("/register", authController.register)