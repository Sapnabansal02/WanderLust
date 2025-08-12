const express = require("express");
const router = express.Router({mergeParams: true}); // mergeprams to get id from app.js to this class
const Listing = require("../models/listing.js");
const wrapAsync = require("../utlis/wrapAsync.js");
const ExpressError = require("../utlis/ExpressError.js");
const Review = require("../models/review.js");
const { validateReview, isLoggedIn , isReviewAuthor} = require("../middleware.js");

const reviewControllers = require("../controllers/review.js");

// review routeeee...................
// no need to descrie index route because it done through listings path
router.post("/" ,isLoggedIn,validateReview ,wrapAsync(reviewControllers.createReview ));

// delete review route....

router.delete("/:reviewId",isLoggedIn,isReviewAuthor, wrapAsync( reviewControllers.destroyReview))

module.exports = router;