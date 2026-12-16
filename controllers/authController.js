const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const register = async (req, res) => {
  const { first_name, last_name, email, password } = req.body;
  if (!first_name || !last_name || !email || !password) {
    return res.status(400).json({ message: "All fields are required" });
  }

  const foundUser = await User.findOne({ email: email }).exec();

  if (foundUser) {
    return res.status(401).json({ message: "User already exists" });
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const user = await User.create({
    first_name,
    last_name,
    email,
    password: hashedPassword,
  });

  const accessToken = jwt.sign(
    {
      UserInfo: { id: user._id },
    },
    process.env.ACCESS_TOKEN_SECRET,
    { expiresIn: "15m" },
  );

  const refreshToken = jwt.sign(
    {
      UserInfo: { id: user._id },
    },
    process.env.REFRESH_TOKEN_SECRET,
    { expiresIn: "7d" },
  );

  res.cookie("jwt", refreshToken, {
    httpOnly: true, //accesible only by web server
    secure: true, // accesible by https
    sameSite: "None", // cross - site cookie => None or Strict : subdomain
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  });

  res.json({
    accessToken,
    email: user.email,
    first_name: user.first_name,
    last_name: user.last_name,
  });
};

const login = async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ message: "All Fields are required" });
  }
  const foundUser = await User.findOne({ email: email }).exec();

  if (!foundUser) {
    return res.status(401).json({ message: "User does not exist" });
  }
  const checkPassword = await bcrypt.compare(password, foundUser.password);

  if (!checkPassword)
    return res.status(401).json({ message: "Wrong Password" });

  const accessToken = jwt.sign(
    {
      UserInfo: { id: foundUser._id },
    },
    process.env.ACCESS_TOKEN_SECRET,
    { expiresIn: "15m" },
  );

  const refreshToken = jwt.sign(
    {
      UserInfo: { id: foundUser._id },
    },
    process.env.REFRESH_TOKEN_SECRET,
    { expiresIn: "7d" },
  );

  res.cookie("jwt", refreshToken, {
    httpOnly: true, //accesible only by web server
    secure: false, // accesible by https
    sameSite: "None", // cross - site cookie => None or Strict : subdomain
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  });

  res.json({
    accessToken,
    email: foundUser.email,
  });
};

const refresh = (req, res) => {
  const cookies = req.cookies;
  if (!cookies?.jwt) return res.status(401).json({ message: "Unautorized" });

  const refreshToken = cookies.jwt;
  jwt.verify(
    refreshToken,
    process.env.REFRESH_TOKEN_SECRET,
    async (err, decoded) => {
      if (err) return res.status(403).json({ message: "Forbiden" });
      const foundUser = await User.findById(decoded.UserInfo.id).exec();
      if (!foundUser) return res.status(401).json({ message: "Unautorized" });

      const accessToken = jwt.sign(
        {
          UserInfo: { id: foundUser._id },
        },
        process.env.ACCESS_TOKEN_SECRET,
        { expiresIn: "15m" },
      );

      return res.json({ accessToken });
    },
  );
};

const logout = (req, res) => {
  const cookies = req.cookies;
  if (!cookies?.jwt) return res.sendStatus(204); //No content

  res.clearCookie("jwt", {
    httpOnly: true,
    sameSite: "None",
    secure: true,
  });

  return res.status(200).json({message:"Cookie cleared"});
};

module.exports = { register, login, refresh, logout };
