const express = require("express");
const path = require("path");
const multer = require("multer");
const { body, validationResult } = require("express-validator");
const session = require("express-session");
const FileStore = require("session-file-store")(session);
const fs = require("fs");

const app = express();
app.set("view engine", "ejs");
app.use(express.urlencoded({ extended: true }));

app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.set("view engine", "ejs");
app.use(express.urlencoded({ extended: true }));

// Session setup
app.use(session({
    store: new FileStore(),
    secret: "secretKey123",
    resave: false,
    saveUninitialized: false
}));

// Multer
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, "uploads/");
    },
    filename: function (req, file, cb) {
        cb(null, Date.now() + path.extname(file.originalname));
    }
});
const upload = multer({ storage });


function isLoggedIn(req, res, next) {
    if (req.session.user) {
        next();
    } else {
        res.redirect("/login");
    }
}

// ---------- routes-------------------

// Registration Form
app.get("/register", (req, res) => {
    res.render("register", { errors: [], old: {} });
});

// Handle Registration
app.post("/register",
    upload.fields([{ name: "profilePic", maxCount: 1 }, { name: "otherPics", maxCount: 5 }]),
    [
        body("username").notEmpty().withMessage("Username required"),
        body("email").isEmail().withMessage("Valid email required"),
        body("password").isLength({ min: 6 }).withMessage("Password must be 6 chars"),
        body("confirmPassword").custom((val, { req }) => {
            if (val !== req.body.password) throw new Error("Passwords must match");
            return true;
        }),
        body("gender").notEmpty().withMessage("Select gender"),
        body("hobbies").isArray().withMessage("Select at least one hobby")
    ],
    (req, res) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.render("register", { errors: errors.array(), old: req.body });
        }

        // Store data in session 
        req.session.user = {
    username: req.body.username,
    email: req.body.email,
    password: req.body.password,   
    gender: req.body.gender,
    hobbies: req.body.hobbies,
    profilePic: req.files.profilePic ? req.files.profilePic[0].filename : null,
    otherPics: req.files.otherPics ? req.files.otherPics.map(f => f.filename) : []
};

        res.redirect("/login");
    }
);

// Profile (after successful registration/login)
app.get("/profile", isLoggedIn, (req, res) => {
    res.render("profile", { user: req.session.user });
});

// Download user data
app.get("/download", isLoggedIn, (req, res) => {
    const user = req.session.user;
    const filePath = path.join(__dirname, "userData.json");
    fs.writeFileSync(filePath, JSON.stringify(user, null, 2));
    res.download(filePath, "userData.json");
});

// Login page
app.get("/login", (req, res) => {
    res.render("login", { error: null });
});

// Handle login (check against session user)
app.post("/login", (req, res) => {
    const { email, password } = req.body;
    if (req.session.user &&
        // req.session.user.username === username &&
        req.session.user.email === email &&
        req.session.user.password === password
    ) {
        req.session.isAuth = true;
        res.redirect("/profile");
    } else {
        res.render("login", { error: "Invalid login" });
    }
});

// Logout
app.get("/logout", (req, res) => {
    req.session.destroy(err => {
        res.redirect("/login");
    });
});

app.listen(3000, () => console.log("Server running on http://localhost:3000"));
