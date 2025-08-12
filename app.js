if(process.env.NODE_ENV != "production"){
    require('dotenv').config()
}
const express = require("express");
const app =express();
const mongoose = require("mongoose");
const path= require("path");
const methodOverride = require('method-override');
const ejsMate = require('ejs-mate');
const ExpressError = require("./utlis/ExpressError.js");
const session = require("express-session"); 
const MongoStore = require('connect-mongo');
const flash = require("connect-flash");
const passport = require("passport");
const LocalStrategy = require("passport-local");
const User = require("./models/user.js");

const listingRouter = require("./routes/listing.js");
const reviewRouter = require("./routes/review.js");
const userRouter = require("./routes/user.js");


const dbUrl = process.env.ATLASDB_URL; 
main()
.then(()=>{
    console.log("connected to db");
}).catch((err) =>{
    console.log(err);
});

app.set("view engine","ejs");
app.set("views" ,path.join(__dirname,"views"));
app.use(express.urlencoded({ extended: true }));
app.use(methodOverride('_method'));
app.engine('ejs', ejsMate);
app.use(express.static(path.join(__dirname,"/public")));

async function main() {
    await mongoose.connect(dbUrl);
}

const store = MongoStore.create({
    mongoUrl: dbUrl,
    crypto:{
        secret:process.env.SECRET,
    },
    touchAfter: 24*3600,
});

store.on("error",() =>{
    console.log("ERROR ON MONGO REST SESSION STORE",err);
});
 sessionOptions ={
    store,
    secret:process.env.SECRET,
    resave: false,
    saveUninitialized: true,
    Cookie: {
        expires: Date.now() + 7*24*60*60*1000,
        maxAge: 7*24*60*60*1000,
        httpOnly :  true,
    },
};

app.use(session(sessionOptions));
app.use(flash());
app.use(passport.initialize()); //it is use for initalize
app.use(passport.session());  // it is for identify  one user have ONE Session 
passport.use(new LocalStrategy(User.authenticate())); // ye locall stratgey  ko passport ka use krke authentiacte kr rha h
passport.serializeUser(User.serializeUser());  // use to store
passport.deserializeUser(User.deserializeUser()); // use to remove from storage

app.use((req,res,next) =>{
    res.locals.success = req.flash("success");
    res.locals.error = req.flash("error");
    res.locals.currUser = req.user ;
    next();
})

app.get("/registerdUser", async(req,res)=>{

    let fakeUser = new User({
        email:  "manmeetsan5@gmail.com" ,
        username : "manmeet",
    });

    let registerdd = await User.register(fakeUser , "sapna");
    res.send(registerdd);
});


app.use("/listings",listingRouter);
app.use("/listings/:id/reviews" ,reviewRouter);
app.use("/", userRouter);
//first listing....

// app.get("/testListing", async (req,res) =>
// {
//     let sampleListing = new Listing({
//         title: "My villa",
//         description: "at beach",
//         price: 1000,
//         location: "bali",
//         country: "India",
//     });

//     await sampleListing.save()
//     .then(() =>{
//         console.log("suceesfull saved");
//         res.send("Sucessfully...")
//     }).catch((err) =>{
//         console.log(err);
//     });
//  })

//handle all wrong routes 

// app.all("*" , (req,res,next) =>{
//  next(new ExpressError(404 , "Page not found"));
// });

//middleware to handle async error

app.use((err, req,res,next) =>{
 let{statusCode=500 , message="something went work"} = err;
 res.status(statusCode).render("Listings/error.ejs" , { message });
});

app.get("/",(req,res)=>{
    res.redirect("/listings");
});

app.listen(8080,()=>{
 console.log("server is connecting");
});
