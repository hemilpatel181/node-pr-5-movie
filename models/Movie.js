const mongoose = require("mongoose");

const movieSchema = new mongoose.Schema(
    {
        movieName: {
            type: String,
            required: true,
            trim: true
        },
        image: {
            type: String,
            required: true,
            trim: true
        },
        rating: {
            type: Number,
            required: true,
            min: 0,
            max: 10
        },
        genre: {
            type: String,
            required: true,
            trim: true,
            enum: ["Comedy", "Drama", "Romantic", "Horror", "Action", "Thriller", "Adventure", "Sci-Fi", "Animation", "Crime"]
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Movie", movieSchema);
