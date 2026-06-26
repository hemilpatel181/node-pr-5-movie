const mongoose = require("mongoose");

const movieSchema = new mongoose.Schema(
    {
        movieName: String,
        image: String,
        rating: Number,
        genre: String
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("MovieProduct", movieSchema);
