
const Users = require("../models/Users");
const {verifyToken, 
    verifyTokenAndAuthorization, 
    verifyTokenAndAdmin} = require("./verifyToken");

const router = require("express").Router();

//update

router.put("/:id", verifyToken, async (req,res)=>{
    if(req.body.password){
        req.body.password= CryptoJS.AES.encrypt(
            req.body.password,
            process.env.PASS_SEC
        ).toString();
    }

    try{
        const updatedUser = await User.findByIdAndUpdate(
            req.params.id, 
            {
            $set: req.body,
        },{new: true});
        res.status(200).json(updatedUser);
    }catch(err){
        res.status(500).json (err)};
});

//delete

router.delete("/:id", verifyTokenAndAuthorization, async (req,res)=>{
    try{
        await Users.findByIdAndDelete(req.params.id);
        res.status(200).json("user has been deleted...");
    }catch(err){
        res.status(500).json(err);
    }
});


//get user
router.get("/find/:id", verifyTokenAndAdmin, async (req,res)=>{
    try{
        const user = await Users.findById(req.params.id);
        const { password, ...others} = user._doc;
        res.status(200).json(others);
    }catch(err){
        res.status(500).json(err);
    }
});


//module.exports = router;

module.exports = router;