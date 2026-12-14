
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import Admin from "../models/Admin.js";
import Vehicle from "../models/Vehicle.js";
import Booking from "../models/Booking.js";

// Admin login
export const adminLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required."
      });
    }

    const admin = await Admin.findOne({
      email: email.trim().toLowerCase()
    });

    if (!admin || !(await bcrypt.compare(password, admin.password))) {
      return res.status(401).json({
        success: false,
        message: "Invalid admin email or password."
      });
    }

    const token = jwt.sign(
      { id: admin._id, role: "admin" },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.status(200).json({
      success: true,
      message: "Admin login successful.",
      token,
      admin: {
        id: admin._id,
        name: admin.name,
        email: admin.email
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Admin login failed.",
      error: error.message
    });
  }
};

// Dashboard statistics
export const getDashboardStats = async (req, res) => {
  try {
    const [
      totalVehicles,
      totalBookings,
      pendingBookings,
      confirmedBookings,
      rejectedBookings,
      revenueResult
    ] = await Promise.all([
      Vehicle.countDocuments({ isActive: true }),
      Booking.countDocuments(),
      Booking.countDocuments({ status: "Pending" }),
      Booking.countDocuments({ status: "Confirmed" }),
      Booking.countDocuments({ status: "Rejected" }),
      Booking.aggregate([
        { $match: { status: "Confirmed" } },
        { $group: { _id: null, total: { $sum: "$totalAmount" } } }
      ])
    ]);

    res.status(200).json({
      success: true,
      stats: {
        totalVehicles,
        totalBookings,
        pendingBookings,
        confirmedBookings,
        rejectedBookings,
        confirmedRevenue: revenueResult[0]?.total || 0
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to load dashboard statistics.",
      error: error.message
    });
  }
};

// View all bookings
export const getAllBookings = async (req, res) => {
  try {
    const bookings = await Booking.find()
      .populate("vehicle", "name brand model image pricePerDay")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: bookings.length,
      bookings
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to load bookings.",
      error: error.message
    });
  }
};

// Approve or reject a booking
export const updateBookingStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const { bookingId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(bookingId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking ID."
      });
    }

    if (!["Confirmed", "Rejected", "Cancelled"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking status."
      });
    }

    const booking = await Booking.findById(bookingId);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found."
      });
    }

    if (booking.status === "Cancelled" || booking.status === "Rejected") {
      return res.status(400).json({
        success: false,
        message: "This booking is already closed and cannot be updated."
      });
    }

    if (status === "Confirmed") {
      const conflict = await Booking.findOne({
        _id: { $ne: booking._id },
        vehicle: booking.vehicle,
        status: { $in: ["Pending", "Confirmed"] },
        pickupDate: { $lt: booking.returnDate },
        returnDate: { $gt: booking.pickupDate }
      });

      if (conflict) {
        return res.status(409).json({
          success: false,
          message: "Cannot confirm this booking because another active booking overlaps these dates."
        });
      }
    }

    booking.status = status;
    await booking.save();

    const updatedBooking = await Booking.findById(booking._id)
      .populate("vehicle", "name brand model");

    res.status(200).json({
      success: true,
      message: `Booking ${status.toLowerCase()} successfully.`,
      booking: updatedBooking
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to update booking status.",
      error: error.message
    });
  }
};
