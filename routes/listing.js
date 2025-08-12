const express = require("express");
const router = express.Router();
const Listing = require("../models/listing.js");
const wrapAsync = require("../utlis/wrapAsync.js");
const {isLoggedIn , isOwner , validateListing} = require("../middleware.js");
const multer  = require('multer')
const {storage} = require("../cloudconfig.js");
const upload = multer({ storage });

const listingControllers = require("../controllers/listing.js");

router.route("/")
.get(wrapAsync(listingControllers.index))
.post(isLoggedIn,validateListing ,upload.single('listing[image]') 
,wrapAsync(listingControllers.createListing));

//new route..
router.get("/new",isLoggedIn ,listingControllers.renderNewForm);
router.get("/filter/:id", wrapAsync(listingControllers.filter));
router.get("/search", listingControllers.search);

router.route("/:id")
.get( wrapAsync(listingControllers.showListing))
.put(isOwner, isLoggedIn ,
     upload.single('listing[image]'),validateListing,
     wrapAsync(listingControllers.updateListing))
.delete(isOwner, isLoggedIn, wrapAsync(listingControllers.deleteListing));

//edit route
router.get("/:id/edit" ,isOwner,isLoggedIn, wrapAsync(listingControllers.renderEditForm));

router.get(
  "/:id/reservelisting",
  isLoggedIn,
  wrapAsync(listingControllers.reserveListing)
);

module.exports = router;