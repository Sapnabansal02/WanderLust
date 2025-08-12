const Listing = require("../models/listing.js");

module.exports.index = async (req,res) =>
{
    const allListings = await Listing.find({});
    res.render("Listings/index.ejs",{ allListings });
}

module.exports.renderNewForm = (req,res) =>{
    res.render("Listings/new.ejs");
}

 module.exports.showListing =async (req,res) =>{
    let { id } = req.params;
    const listing = await Listing.findById(id).
    populate({path:"reviews" , 
        populate:{
        path: "author",
        }
    }).
    populate("owner");
    if(!listing){
        req.flash("error" ,"Listing you requested is does not exit");
       return res.redirect("/listings"); 
    }
    res.render("Listings/show.ejs" , { listing });
}

module.exports.createListing =async(req,res,next) =>{
    let url = req.file.path;
    let filename = req.file.path;
    const newListing = new Listing(req.body.listing); //age hum no ko nhi lnge price m to y database se error ayega jisko handle krna jaruri h
    newListing.owner = req.user._id;
    newListing.image = {url,filename};
    await newListing.save();
    req.flash("success" , "New Listing Created");
    res.redirect("/listings");
 }


module.exports.renderEditForm= async (req,res) =>{
    let { id } = req.params;
    const listing = await Listing.findById(id);
   if(!listing){
        req.flash("error" ,"Listing you requested is does not exit");
        return res.redirect("/listings");
    }
    let Originalurl = listing.image.url;
    Originalurl = Originalurl.replace("/uploads","/uploads/w_250");
    res.render("Listings/edit.ejs" , { listing , Originalurl });
}

module.exports.updateListing = async (req, res) => {
  let { id } = req.params;
  let listing = await Listing.findByIdAndUpdate(id, { ...req.body.listing });

  if(typeof req.file !== "undefined"){
   let url= req.file.path;
    let filename = req.file.path;
    listing.image = {url,filename};
    await listing.save();
  }
  req.flash("success" , "Listing Updated");
  res.redirect(`/listings/${id}`);
}

module.exports.filter = async (req, res, next) => {
  let { id } = req.params;
  let allListings = await Listing.find({ category: { $all: [id] } });
  if (allListings.length != 0) {
    res.locals.success = `Listings Filtered by ${id}!`;
    res.render("Listings/index.ejs", { allListings });
  } else {
    req.flash("error", `There is no any Listing for ${id}!`);
    res.redirect("/listings");
  }
};


module.exports.search = async (req, res) => {
  let input = req.query.q.trim().replace(/\s+/g, " ");
  if (input == "" || input == " ") {
    req.flash("error", "Please enter search query!");
    res.redirect("/listings");
  }

  let data = input.split("");
  let element = "";
  let flag = false;
  for (let index = 0; index < data.length; index++) {
    if (index == 0 || flag) {
      element = element + data[index].toUpperCase();
    } else {
      element = element + data[index].toLowerCase();
    }
    flag = data[index] == " ";
  }

//  "I searched the database for listings where the title includes the word the user typed. If I find any, I show them on the page with a success message and stop there."

   let allListings = await Listing.find({
     title: { $regex: element, $options: "i" },// $regex: element → it’s like saying: “Does the title have this word anywhere?”
     });                                       // $options: "i" → don’t care about capital or small letters (case-insensitive).
                                                   
  if (allListings.length != 0) {
    res.locals.success = "Listings searched by Title!";
    res.render("Listings/index.ejs", { allListings });
    return;
  }
//"We didn’t find any listings by title, so let’s try searching by category now."
  if (allListings.length == 0) {
    allListings = await Listing.find({
      category: { $regex: element, $options: "i" },
    }).sort({ _id: -1 });    ////It sorts the results from newest to oldest (based on _id).
    if (allListings.length != 0) {
      res.locals.success = "Listings searched by Category!";
      res.render("Listings/index.ejs", { allListings });
      return;
    }
  }

  //"We didn’t find any listings by catogery, so let’s try searching by country now."
  if (allListings.length == 0) {
    allListings = await Listing.find({
      country: { $regex: element, $options: "i" },
    }).sort({ _id: -1 });    //It sorts the results from newest to oldest (based on _id).
    if (allListings.length != 0) {
      res.locals.success = "Listings searched by Country!";
      res.render("Listings/index.ejs", { allListings });
      return;
    }
  }

  if (allListings.length == 0) {
    allListings = await Listing.find({
      location: { $regex: element, $options: "i" },
    }).sort({ _id: -1 });
    if (allListings.length != 0) {
      res.locals.success = "Listings searched by Location!";
      res.render("Listings/index.ejs", { allListings });
      return;
    }
  }

  const intValue = parseInt(element, 10);
  const intDec = Number.isInteger(intValue);

  if (allListings.length == 0 && intDec) {   //agr listing bhi na ho aur and input number is not in decimal then search by price
    allListings = await Listing.find({ price: { $lte: element } }).sort({  //less than
      price: 1,
    });
    if (allListings.length != 0) {
      res.locals.success = `Listings searched by price less than Rs ${element}!`;
      res.render("Listings/index.ejs", { allListings });
      return;
    }
  }
  if (allListings.length == 0) {
    req.flash("error", "No listings found based on your search!");
    res.redirect("/listings");
  }
};

module.exports.deleteListing =async (req,res) =>{
    let { id } = req.params;
    let deletedListing = await Listing.findByIdAndDelete(id);
  req.flash("success" , "Listing Deleted");
  res.redirect("/listings");
}


module.exports.reserveListing = async (req, res) => {
  let { id } = req.params;
  req.flash("success", "Reservation Details sent to your Email!");
  res.redirect(`/listings/${id}`);
};