import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import pool from "../config/db.js";

const router = express.Router();

// working with cookies and for security purpose
const cookieOption = {
	httpOnly: true,
	secure: process.env.NODE_ENV === "production", // only send cookies over https in production
	sameSite: "Strict", // prevents attacks
	maxAge: 30 * 24 * 60 * 60 * 1000, // Cookie will expire in 30 Day
};

// generate token
const generatToken = (user) => {
	return jwt.sign({ id }, process.env.JWT_TOKEN, { expiresIn: "30d" });
};

// Register Endpoint
router.post("/register", async (req, res) => {
	const { username, email, password } = req.body;

	if (!username || !email || !password) {
		return res
			.status(400)
			.json({ message: "Please provide all the required fields" });
	}

	const userExists = await pool.query(
		"SELECT * FROM users WHERE email = $1",
		[email]
	);

	if (userExists.rows.length > 0) {
		return res.status(400).json({ message: "User already exists." });
	}

	const hashedPassword = await bcrypt.hash(password, 10);

	const newUser = await pool.query(
		"INSERT INTO users (username, email, password) VALUES ($1, $2, $3) RETURNING id, name, email",
		[username, email, password]
	);
});
