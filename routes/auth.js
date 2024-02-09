const router = require("express").Router();
const User = require("../models/Users");
const dotenv = require("dotenv");
const CryptoJS = require("crypto-js");
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");

dotenv.config();
async function ensureConnection() {
  if (!mongoose.connection.readyState) {
      await mongoose.connect(process.env.MONGO_URL);
  }
}

//register
router.post("/register", async (req, res) => {
  try {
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
    console.log(err);
    // res.status(500).json(err);
  }
});

//LOGIN

router.post("/login", async (req, res) => {
  try {

    ensureConnection();
    const user = await User.findOne({ email: req.body.email });
    !user && res.status(401).json("wrong credentials !");
    //console.log(user)
    const hashedPassword = CryptoJS.AES.decrypt(
      user.password,
      process.env.PASS_SEC
    );
    console.log(hashedPassword);
    const Origipassword = hashedPassword.toString(CryptoJS.enc.Utf8);

<<<<<<< HEAD
    // Origipassword !== req.body.password &&
    //   res.status(402).json("wrong password!");
    if(Origipassword !==req.body.password){
=======
     if(Origipassword !==req.body.password){
>>>>>>> c77f3f933656f4fc07d21abddff58007c13b0ef5
      return res.status(402).json("wrong password!") ;

    } 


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
