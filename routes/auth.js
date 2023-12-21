const router = require("express").Router();
const User = require("../models/Users");
const dotenv = require("dotenv");
const CryptoJS = require("crypto-js");
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose")

dotenv.config();
async function ensureConnection() {
    if (!mongoose.connection.readyState) {
        await mongoose.connect(process.env.MONGO_URL);
    }
  }
//register
router.post("/register", async (req, res) => {
  //   try {
  //     res.status(200).json({ message: "registration is successfull" });
  //   } catch (error) {
  //     res.status(500).json({ message: "unsuccessfull registration" });
  //   }

  try {
    // await mongoose.connect(process.env.MONGO_URL);
    // console.log("DB connection is successful");

    ensureConnection();
    // console.log("running");
    const newUser = new User({
      username: req.body.username,
      email: req.body.email,
      password: CryptoJS.AES.encrypt(
        req.body.password,
        process.env.PASS_SEC
      ).toString(),
    });

    const savedUser = await newUser.save();
    res.status(201).json(savedUser);
  } catch (err) {
    console.log(err)
    // res.status(500).json(err);
  }
});

//LOGIN

router.post("/login", async (req, res) => {
  try {
    const user = await User.findOne({ username: req.body.username });
    !user && res.status(401).json("wrong credentials !");

    const hashedPassword = CryptoJS.AES.decrypt(
      user.password,
      process.env.PASS_SEC
    );
    const Origipassword = hashedPassword.toString(CryptoJS.enc.Utf8);

    Origipassword !== req.body.password &&
      res.status(401).json("wrong credentials !");

    const accessToken = jwt.sign(
      {
        id: user._id,
        isAdmin: user.isAdmin,
      },
      process.env.JWT_SEC,
      { expiresIn: "3d" }
    );

    const { password, ...others } = user._doc;

    res.status(200).json({ ...others, accessToken });
  } catch (err) {
    res.status(500).json(err);
  }
});

module.exports = router;
