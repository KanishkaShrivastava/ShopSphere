
import User from "../models/User.js";
import jwt from "jsonwebtoken";

const COOKIE_NAME = "shopsphere_token";

// JWT Code
function generateToken(id) {
  return jwt.sign(
    { id },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "1d" }
  );
}

function setTokenCookie(res, token) {
  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 24 * 60 * 60 * 1000,
  });
}

// REGISTER
export const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (
  typeof name !== "string" ||
  typeof email !== "string" ||
  typeof password !== "string" ||
  !name.trim() ||
  !email.trim() ||
  !password
) {
  return res.status(400).json({
    success: false,
    message: "Please provide name, email and password."
  });
}

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must contain at least 8 characters.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists.",
      });
    }

    // Public registration always creates a customer.
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password,
      role: "customer",
    });

    console.log("User created:", user._id);
    console.log("Database:", User.db.name);
    console.log("Collection:", User.collection.name);

    const token = generateToken(user._id);
    setTokenCookie(res, token);

    res.status(201).json({
      success: true,
      message: "Registration successful.",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Email is already registered.",
      });
    }

    res.status(500).json({
      success: false,
      message: "Registration failed.",
    });
  }
};

// BulkRegistration
export const bulkRegister = async (req, res) => {
  try {
    const { users } = req.body;

    if (!Array.isArray(users) || users.length === 0 || users.length > 50) {
      return res.status(400).json({
        success: false,
        message: "Provide between 1 and 50 users."
      });
    }

    const createdUsers = [];

    for (const item of users) {
      if (
        typeof item.name !== "string" ||
        typeof item.email !== "string" ||
        typeof item.password !== "string" ||
        !item.name.trim() ||
        !item.email.trim() ||
        item.password.length < 8
      ) {
        return res.status(400).json({
          success: false,
          message: "Each user must have a valid name, email and password of at least 8 characters."
        });
      }

      const user = await User.create({
        name: item.name.trim(),
        email: item.email.trim().toLowerCase(),
        password: item.password,
        role: "customer"
      });

      createdUsers.push({
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      });
    }

    res.status(201).json({
      success: true,
      message: "Users created successfully.",
      users: createdUsers
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Bulk registration failed."
    });
  }
};

// LOGIN
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Please provide email and password.",
      });
    }

    const user = await User.findOne({
      email: email.trim().toLowerCase(),
    }).select("+password");

    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: "Your account is inactive.",
      });
    }

    const token = generateToken(user._id);
    setTokenCookie(res, token);

    res.status(200).json({
      success: true,
      message: "Login successful.",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Login failed.",
    });
  }
};

// LOGOUT
export const logout = (req, res) => {
  res.clearCookie(COOKIE_NAME, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
  });

  res.status(200).json({
    success: true,
    message: "Logged out successfully.",
  });
};

// GET LOGGED-IN USER
export const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    res.status(200).json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        addresses: user.addresses,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to fetch profile.",
    });
  }
};
