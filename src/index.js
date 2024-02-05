const express = require("express");
const app = express();
const path = require("path");
const cors = require("cors");
const multer = require("multer");
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const userRoute = require("../routes/user");
const authRoute = require("../routes/auth");
const Image = require("../models/image");

dotenv.config();

mongoose
  .connect(process.env.MONGO_URL)
  .then(() => console.log("DB Connection Success"))
  .catch((err) => {
    console.log(err);
  });

letCors = { origin: ["http://localhost:3000"] }; //allowing cors to access the port 3000
app.use(cors(letCors));
app.use(express.json()); //allows you to use the json

app.use("/api/users", userRoute);
app.use("/api/auth", authRoute);

// Storage engine

const storage = multer.diskStorage({
  destination: "./upload/images",
  filename: (req, file, cb) => {
    const date = new Date().toISOString().replace(/:/g, "-");
    const fileName =
      date +
      path.parse(file.originalname).name +
      path.extname(file.originalname);
    cb(null, fileName);
  },
});

//File filter function

  const fileFilter = (req, file, cb) => {
  const allowedFileTypes = /jpeg|jpg|png/;
  const extname = allowedFileTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedFileTypes.test(file.mimetype);

  if (extname && mimetype) {
    return cb(null, true);
  } else {
    cb("Error: Only images are allowed!");
  }
};

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024,
  },
 // dest: "./upload/images",
 fileFilter: fileFilter,
});

app.use("/profile", express.static("upload/images"));
app.post("/upload", upload.single("profile"), async (req, res) => {
  const profilee = `http://localhost:4000/profile/${req?.file?.filename}`;
  
  //saving image to the database
  
  try{
    const image = new Image ({
      filename: req.file.filename,
      path: profilee,
    });
    await image.save();
    res.json({
      success: 1,
      profile_url: profilee,
    });
  }catch(error){
    console.log("error saving image to database",error);
    return res.status(500).json({success: 0, error: "Database error"})
  }
});

app.listen(8080, () => {
  console.log("Server running on port:8080");
});
