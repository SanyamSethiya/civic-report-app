const User = require("../models/User");
const generateToken = require("../utils/generateToken");

async function signup(req, res) {
  try {
    const { name, email, password, role, city, state } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: "Name, email, and password are required." });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters." });
    }

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(409).json({ message: "An account with this email already exists." });
    }

    // Only allow "staff" role via signup if explicitly requested - in a real
    // deployment, staff accounts would be pre-provisioned by an admin instead.
    const user = await User.create({
      name,
      email,
      password,
      role: role === "staff" ? "staff" : "citizen",
      city: city || "",
      state: state || "",
    });

    const token = generateToken(user._id, user.role);
    res.status(201).json({
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
    });
  } catch (err) {
    res.status(500).json({ message: "Signup failed.", error: err.message });
  }
}

async function login(req, res) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required." });
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    const token = generateToken(user._id, user.role);
    res.json({
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
    });
  } catch (err) {
    res.status(500).json({ message: "Login failed.", error: err.message });
  }
}

async function getMe(req, res) {
  res.json({ user: req.user });
}

module.exports = { signup, login, getMe };
