const userModel = require("../models/user.model")
const bcrypt = require("bcryptjs")
const jwt = require("jsonwebtoken")
const tokenBlacklistModel = require("../models/blacklist.model")

const COOKIE_OPTIONS = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 24 * 60 * 60 * 1000  // 1 day
}

/**
 * @name registerUserController
 * @description Register a new user. Expects username, email and password in request body.
 * @access Public
 */
async function registerUserController(req, res) {
    try {
        const { username, email, password } = req.body

        if (!username || !email || !password) {
            return res.status(400).json({ message: "Please provide username, email and password" })
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
        if (!emailRegex.test(email)) {
            return res.status(400).json({ message: "Please provide a valid email address" })
        }

        if (password.length < 6) {
            return res.status(400).json({ message: "Password must be at least 6 characters" })
        }

        const isUserAlreadyExists = await userModel.findOne({ $or: [{ username }, { email }] })
        if (isUserAlreadyExists) {
            return res.status(400).json({ message: "Account already exists with this email address or username" })
        }

        const hash = await bcrypt.hash(password, 10)
        const user = await userModel.create({ username, email, password: hash })

        const token = jwt.sign(
            { id: user._id, username: user.username },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        )

        res.cookie("token", token, COOKIE_OPTIONS)

        res.status(201).json({
            message: "User registered successfully",
            user: { id: user._id, username: user.username, email: user.email }
        })
    } catch (err) {
        console.error("Register error:", err)
        res.status(500).json({ message: "Internal server error" })
    }
}

/**
 * @name loginUserController
 * @description Login a user. Expects email and password in request body.
 * @access Public
 */
async function loginUserController(req, res) {
    try {
        const { email, password } = req.body

        if (!email || !password) {
            return res.status(400).json({ message: "Please provide email and password" })
        }

        const user = await userModel.findOne({ email })
        if (!user) {
            return res.status(400).json({ message: "Invalid email or password" })
        }

        const isPasswordValid = await bcrypt.compare(password, user.password)
        if (!isPasswordValid) {
            return res.status(400).json({ message: "Invalid email or password" })
        }

        const token = jwt.sign(
            { id: user._id, username: user.username },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        )

        res.cookie("token", token, COOKIE_OPTIONS)

        res.status(200).json({
            message: "User logged in successfully.",
            user: { id: user._id, username: user.username, email: user.email }
        })
    } catch (err) {
        console.error("Login error:", err)
        res.status(500).json({ message: "Internal server error" })
    }
}

/**
 * @name logoutUserController
 * @description Clear token cookie and blacklist the token.
 * @access Public
 */
async function logoutUserController(req, res) {
    try {
        const token = req.cookies.token
        if (token) {
            await tokenBlacklistModel.create({ token })
        }
        res.clearCookie("token", COOKIE_OPTIONS)
        res.status(200).json({ message: "User logged out successfully" })
    } catch (err) {
        console.error("Logout error:", err)
        res.status(500).json({ message: "Internal server error" })
    }
}

/**
 * @name getMeController
 * @description Get current logged-in user details.
 * @access Private
 */
async function getMeController(req, res) {
    try {
        const user = await userModel.findById(req.user.id)
        if (!user) {
            return res.status(404).json({ message: "User not found" })
        }
        res.status(200).json({
            message: "User details fetched successfully",
            user: { id: user._id, username: user.username, email: user.email }
        })
    } catch (err) {
        console.error("Get me error:", err)
        res.status(500).json({ message: "Internal server error" })
    }
}

module.exports = { registerUserController, loginUserController, logoutUserController, getMeController }
