const express = require("express");
const bodyParser = require("body-parser");
const session = require("express-session");
const FileStore = require("session-file-store")(session);
const path = require("path");

const app = express();
app.set("view engine", "ejs");
app.use(bodyParser.urlencoded({ extended: true }));

// ✅ Configure session with file store
app.use(
  session({
    store: new FileStore({}),
    secret: "mySecretKey123", // change this in real app
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 1000 * 60 * 5 }, // 5 minutes
  })
);

// Dummy user (normally from DB)
const USER = {
  username: "admin",
  password: "123456"
};

// GET login page
app.get("/", (req, res) => {
  if (req.session.username) {
    return res.redirect("/dashboard");
  }
  res.render("login", { error: null });
});

// POST login
app.post("/login", (req, res) => {
  const { username, password } = req.body;

  if (username === USER.username && password === USER.password) {
    req.session.username = username; // store in session
    return res.redirect("/dashboard");
  } else {
    return res.render("login", { error: "Invalid username or password" });
  }
});

// Dashboard (protected route)
app.get("/dashboard", (req, res) => {
  if (!req.session.username) {
    return res.redirect("/");
  }
  res.render("dashboard", { user: req.session.username });
});

// Logout
app.get("/logout", (req, res) => {
  req.session.destroy(err => {
    res.redirect("/");
  });
});

app.listen(3000, () => console.log("Server running on http://localhost:3000"));
