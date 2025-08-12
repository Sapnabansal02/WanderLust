const User = require("../models/user.js");

module.exports.renderSignupForm = async (req,res) =>{
    res.render("user/signup.ejs");
}

module.exports.signup = async(req,res) =>{
    try{
        let {username , email ,password} = req.body;
    let newUser = new User({email, username});
    const registerdUser = await User.register(newUser , password);
    req.login(registerdUser ,(err) =>{ // it is use for direct login after signup
        if(err){
            return next(err);
        }
        req.flash("success" , "Welcome to Wanderlust");
        res.redirect("/listings");
    });
    }catch(e)
    {
        req.flash("error" ,e.message);
        res.redirect("/signup");
    }
    
}

module.exports.renderLoginForm = (req,res) =>{
    res.render("user/login.ejs");
}

module.exports.login = async(req,res) =>{
    req.flash("success" ,"Welcome back to Wanderlust!");
    let redirect = res.locals.redirectUrl || "/listings";
    res.redirect(redirect);
}

module.exports.logout = (req,res,next) =>{
req.logout((err) => {
    if(err) {
        return next(err);
    }
    req.flash("success","You logout Successfully!");
    res.redirect("/listings");
});
}