const Listing = require("./models/listing.js");
const Review = require("./models/review.js");
const ExpressError = require("./utlis/ExpressError.js");
const { listingSchema } = require("./schema.js");
const { reviewSchema } = require("./schema.js");

module.exports.isLoggedIn = (req,res,next) =>{
    if(!req.isAuthenticated()){   // req.isauthenticate is in passport which tell that user should login  
        req.session.redirectUrl = req.originalUrl; // original path save to redirecturl of a seesion
        req.flash("error","You must be Logged in!");
        return res.redirect("/login");
    }
    next();
}

module.exports.saveRedirectUrl = (req,res,next) =>{
    if(req.session.redirectUrl){
        res.locals.redirectUrl = req.session.redirectUrl; //if we direct do that thn passport has change the value but passport can not change locols
    }
    next();
}

module.exports.isOwner = async(req,res,next)=>{
    let { id } = req.params;
    const listing = await Listing.findById(id);
    if(!listing.owner.equals(res.locals.currUser._id)){
        req.flash("error" , "you are not owner of this listing");
        return res.redirect(`/listings/${id}`)
    }
    next();
}

module.exports.validateListing = (req,res,next) =>{
let {error} = listingSchema.validate(req.body);// validate the listing schema to check all field
    if(error){
        let errMsg = error.details.map((el) => el.message).join(",");
        throw new ExpressError(400,errMsg);
    }
    else{
        next();
    }
}
//validate function for reviews....
module.exports.validateReview = (req,res,next) =>{
let {error} = reviewSchema.validate(req.body);// validate the listing schema to check all field
    if(error){
        let errMsg = error.details.map((el) => el.message).join(",");
        throw new ExpressError(400,errMsg);
    }
    else{
        next();
    }
}

module.exports.isReviewAuthor = async(req,res,next)=>{
    let { id, reviewId} = req.params;
    const review = await Review.findById(reviewId);
    if(!review.author.equals(res.locals.currUser._id)){
        req.flash("error" , "you are not owner of this listing");
        return res.redirect(`/listings/${id}`)
    }
    next();
}
