const express = require('express');
const path = require('path');
const fs = require('fs');
const multer = require('multer');
const connectDB = require('./config/db');
const Movie = require('./models/Movie');

const app = express();
const PORT = 3000;

connectDB();

const uploadDir = path.join(__dirname, 'public', 'uploads');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        const uniqueName = Date.now() + '-' + Math.round(Math.random() * 1E9) + path.extname(file.originalname);
        cb(null, uniqueName);
    }
});

const fileFilter = (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
        cb(null, true);
    } else {
        cb(new Error('Only image files are allowed'), false);
    }
};

const upload = multer({ storage, fileFilter });

const deleteMovieImage = (image) => {
    if (!image) return;
    const imagePath = path.join(uploadDir, image);
    if (fs.existsSync(imagePath)) {
        fs.unlinkSync(imagePath);
    }
};

app.set('view engine', 'ejs')
app.use(express.urlencoded({ extended: true }))
app.use(express.static('public'))

app.get('/', (req, res) => {
    console.log("Index page is loading.....");
    res.render('index')
})

app.get('/view-movies', async (req, res) => {
    try {
        console.log("View Movies Page Loaded");
        const movies = await Movie.find().sort({ createdAt: -1 });
        res.render('view-product', { movies })
    } catch (err) {
        console.log(err.message);
        res.redirect('/');
    }
})

app.get('/view-inventory', (req, res) => {
    res.redirect('/view-movies')
})

app.get('/add-movie', (req, res) => {
    console.log("Add movie page loaded");
    res.render('add-product')
})

app.get('/add-product', (req, res) => {
    res.redirect('/add-movie')
})

app.post('/add-movie', upload.single('image'), async (req, res) => {
    try {
        if (!req.file) {
            console.log('Please choose movie image');
            return res.redirect('/add-movie');
        }

        await Movie.create({
            movieName: req.body.movieName,
            image: req.file.filename,
            rating: req.body.rating,
            genre: req.body.genre
        });
        res.redirect('/view-movies')
    } catch (err) {
        if (req.file) {
            deleteMovieImage(req.file.filename);
        }
        console.log(err.message);
        res.redirect('/add-movie')
    }
})

app.post('/add-product', (req, res) => {
    res.redirect('/add-movie')
})

app.get('/edit-movie/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const movie = await Movie.findById(id);
        if (!movie) {
            console.log("Movie Not Found");
            return res.redirect('/view-movies');
        }
        console.log("Edit Movie loaded successfully.");
        res.render('edit-product', { movie });
    } catch (err) {
        console.log(err.message);
        res.redirect('/view-movies');
    }
})

app.get('/edit-product/:id', (req, res) => {
    res.redirect(`/edit-movie/${req.params.id}`)
})

app.post('/edit-movie/:id', upload.single('image'), async (req, res) => {
    try {
        const { id } = req.params;
        const movie = await Movie.findById(id);

        if (!movie) {
            if (req.file) {
                deleteMovieImage(req.file.filename);
            }
            console.log("Movie Not Found");
            return res.redirect('/view-movies');
        }

        const updateData = {
            movieName: req.body.movieName,
            rating: req.body.rating,
            genre: req.body.genre
        };

        if (req.file) {
            deleteMovieImage(movie.image);
            updateData.image = req.file.filename;
        }

        await Movie.findByIdAndUpdate(id, updateData);
        console.log("Movie Updated Successfully");
        res.redirect('/view-movies');
    } catch (err) {
        if (req.file) {
            deleteMovieImage(req.file.filename);
        }
        console.log(err.message);
        res.redirect('/view-movies');
    }
})

app.post('/edit-product/:id', (req, res) => {
    res.redirect(`/edit-movie/${req.params.id}`)
})

app.get('/delete-movie/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const movie = await Movie.findById(id);
        if (movie) {
            deleteMovieImage(movie.image);
            await Movie.findByIdAndDelete(id);
        }
        console.log("Movie Deleted Sucessfully.");
        res.redirect('/view-movies');
    } catch (err) {
        console.log(err.message);
        res.redirect('/view-movies');
    }
})

app.get('/delete-product/:id', (req, res) => {
    res.redirect(`/delete-movie/${req.params.id}`)
})

app.get('/movie-detail/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const movie = await Movie.findById(id);
        if (!movie) {
            console.log("Movie Not Found");
            return res.redirect('/view-movies');
        }
        console.log("Movie Detail Page Loaded successfully !");
        res.render('product-blog', { movie });
    } catch (err) {
        console.log(err.message);
        res.redirect('/view-movies');
    }
})

app.get('/product-blog/:id', (req, res) => {
    res.redirect(`/movie-detail/${req.params.id}`)
})

app.listen(PORT, () => {
    console.log(`Server Running on : http://localhost:${PORT}`);
})
