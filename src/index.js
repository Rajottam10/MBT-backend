const express = require("express")
const app = express()
const path = require("path")
//const hbs = require ("hbs")
//const collection = require("./mongodb")
const cors = require("cors")
const multer = require("multer")
const mongoose = require("mongoose")
const dotenv = require("dotenv")
const userRoute = require("d:/login_/routes/user")
const authRoute = require("d:/login_/routes/auth")

dotenv.config();


// //lama_dev(
// async function main(){
//   await mongoose.connect(process.env.MONGO_URL)
//   console.log("DB connection success")
//   // .then(()=> console.log("DB connection is successfull"))
//   // .catch((err)=>{
//     // console.log("error");
//   // });
// }
// // main()
app.use(express.json());  //allows you to use the json 
app.use("/api/users", userRoute);
app.use("/api/auth", authRoute);



//login and auth

const templatePath = path.join(__dirname, '../templates')

app.use(express.json())
app.set("view engine", "hbs")
app.set("views", templatePath)
app.use(express.urlencoded({ extended: false }))

app.get("/login", (req, res) => {
    res.render("login")
})

app.post("/login", async (req, res) => {
    try {

        const check = await collection.findOne({ name: req.body.name })

        if (check.password === req.body.password) {
            res.render("home")
        }
        else {
            res.send("wrong password")
        }
    }
    catch {
        res.send("wrong details")
    }
})

app.get("/signup", (req, res) => {
    res.render("signup")
})

app.post("/signup", async (req, res) => {
    const data = {
        name: req.body.name,
        password: req.body.password
    }

    await collection.insertMany([data])
    res.render("home")
})

app.use(cors());
// Storage engine
const storage = multer.diskStorage({
    destination: './upload/images',
    filename: (req, file, cb) => {
        const date = new Date().toISOString().replace(/:/g, '-');
        const fileName = date + path.parse(file.originalname).name + path.extname(file.originalname);
        cb(null, fileName);
    }
});

const upload = multer({
    storage: storage,
    limits: {
        fileSize: 10 * 1024 * 1024
    },
    dest: './upload/images'
});

app.use('/profile', express.static('upload/images'));

app.post("/upload", upload.single('profile'), (req, res) => {
    console.log("hello running");
    const profilee = `http://localhost:4000/profile/${req?.file?.filename}`;
    res.json({
        success: 1,
        profile_url: profilee
    });
});


app.listen(4000, () => {
    console.log("port connected");
    console.log("backend server is running");
})