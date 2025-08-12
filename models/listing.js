const express = require("express");
const app=express();
const mongoose =require("mongoose");
const Schema = mongoose.Schema;
const Review = require("./review.js");
const User = require("./user.js");

const listingSchema = new Schema({
    title:{
        type: String,
    },
    description:{
        type: String,
    },
    image: {
  filename: String,
   url: {
    type: String,
    default: "https://images.unsplash.com/photo-1751555005823-8eedda8cbde9?q=80&w=1974&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D" // some placeholder
    }
   },
    price:{
        type: Number,
    },
    location:{
        type: String,
    },
    country:{
        type:String,
    },
    reviews:[{
        type:Schema.Types.ObjectId,
        ref: "Review",
    }],
    owner:{
        type:Schema.Types.ObjectId,
        ref: "User",
    },
    category: {
    type: String,
    },
});

listingSchema.post("findOneAndDelete" , async(listing) =>{
    if(listing) {
        await Review.deleteMany({_id: {$in: listing.reviews }} )
    }
});


const Listing = mongoose.model("Listing",listingSchema);
module.exports = Listing;
