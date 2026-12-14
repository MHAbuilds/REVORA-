
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import Customer from "../models/Customer.js";
import Booking from "../models/Booking.js";

const createToken = (customer) =>
  jwt.sign(
    { id: customer._id, role: "customer" },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );

const customerData = (customer) => ({
  id: customer._id,
  name: customer.name,
  email: customer.email,
  phone: customer.phone
});

export const registerCustomer = async (req, res) => {
  try {
    const { name, email, phone, password } = req.body;

    if (!name?.trim() || !email?.trim() || !phone?.trim() || !password) {
      return res.status(400).json({
        success: false,
        message: "All fields are required."
      });
    }

    if (!/^\S+@\S+\.\S+$/.test(email)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email."
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must contain at least 8 characters."
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    if (await Customer.findOne({ email: normalizedEmail })) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists."
      });
    }

    const customer = await Customer.create({
      name: name.trim(),
      email: normalizedEmail,
      phone: phone.trim(),
      password: await bcrypt.hash(password, 12)
    });

    return res.status(201).json({
      success: true,
      message: "Account created successfully.",
      token: createToken(customer),
      customer: customerData(customer)
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Registration failed."
    });
  }
};

export const loginCustomer = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required."
      });
    }

    const customer = await Customer.findOne({
      email: email.trim().toLowerCase()
    });

    if (!customer || !(await bcrypt.compare(password, customer.password))) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password."
      });
    }

    return res.status(200).json({
      success: true,
      message: "Login successful.",
      token: createToken(customer),
      customer: customerData(customer)
    });
  } catch {
    return res.status(500).json({
      success: false,
      message: "Login failed."
    });
  }
};

export const getCustomerProfile = async (req, res) => {
  try {
    const customer = await Customer.findById(req.customer.id).select("-password");

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: "Customer account not found."
      });
    }

    res.json({ success: true, customer: customerData(customer) });
  } catch {
    res.status(500).json({ success: false, message: "Unable to load profile." });
  }
};

export const getCustomerBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ customer: req.customer.id })
      .populate("vehicle", "name brand model image pricePerDay")
      .sort({ createdAt: -1 });

    res.json({ success: true, count: bookings.length, bookings });
  } catch {
    res.status(500).json({
      success: false,
      message: "Unable to load your bookings."
    });
  }
};

export const cancelCustomerBooking = async (req, res) => {
  try {
    const booking = await Booking.findOne({
      _id: req.params.bookingId,
      customer: req.customer.id
    });

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found."
      });
    }

    if (booking.status !== "Pending") {
      return res.status(400).json({
        success: false,
        message: "Only pending bookings can be cancelled by the customer."
      });
    }

    booking.status = "Cancelled";
    await booking.save();

    res.json({
      success: true,
      message: "Booking cancelled successfully."
    });
  } catch {
    res.status(500).json({
      success: false,
      message: "Unable to cancel booking."
    });
  }
};
