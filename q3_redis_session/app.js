const express = require("express");
const session = require("express-session");
const RedisStore = require("connect-redis").default; 
const Redis = require("ioredis");
const path = require("path");

const app = express();
app.set("view engine", "ejs");
app.use(express.urlencoded({ extended: true }));

// Redis client
const redisClient = new Redis();

// ✅ Session setup with Redis
app.use(
  session({
    store: new RedisStore({ client: redisClient }),
    secret: "k123",
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 1000 * 60 * 10 }, // 10 minutes
  })
);

// Middleware to check login
function isLoggedIn(req, res, next) {
  if (req.session.user) next();
  else res.redirect("/login");
}


app.get("/login", (req, res) => {
  res.render("login", { error: null });
});

app.post("/login", (req, res) => {
  const { username, password } = req.body;

  if (username === "admin" && password === "123456") {
    req.session.user = { username };
    res.redirect("/profile");
  } else {
    res.render("login", { error: "Invalid credentials" });
  }
});

app.get("/profile", isLoggedIn, (req, res) => {
  res.render("profile", { user: req.session.user });
});

app.get("/logout", (req, res) => {
  req.session.destroy((err) => {
    res.redirect("/login");
  });
});

app.listen(3000, () =>
  console.log("Server running at http://localhost:3000")
);
