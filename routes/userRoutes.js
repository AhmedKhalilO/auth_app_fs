const express = require("express");
const userRouter = express.Router();
const userController = require("../controllers/userController");
const verifyJWT = require("../middleware/verifyJWT")

userRouter.use(verifyJWT);
userRouter.route("/").get(userController.getAllUsers);

module.exports = userRouter;