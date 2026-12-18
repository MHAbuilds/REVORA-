import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";

import Admin from "../models/Admin.js";
import Vehicle from "../models/Vehicle.js";
import Booking from "../models/Booking.js";
import Notification from "../models/Notification.js";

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

// View notification history
export const getAllNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find()
      .populate("booking", "pickupDate returnDate totalAmount")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: notifications.length,
      notifications
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to load notification history.",
      error: error.message
    });
  }
};

// Generate simulated SMS message
const createStatusNotification = async (booking, vehicleName, status) => {
  const messages = {
    Confirmed: `Hi ${booking.customerName}, your REVORA booking for ${vehicleName} has been confirmed. We look forward to serving you! Booking ID: ${booking._id}`,

    Rejected: `Hi ${booking.customerName}, we're sorry. Your REVORA booking request for ${vehicleName} could not be approved. Booking ID: ${booking._id}`,

    Cancelled: `Hi ${booking.customerName}, your REVORA booking for ${vehicleName} has been cancelled. For assistance, please contact REVORA. Booking ID: ${booking._id}`
  };

  return Notification.create({
    booking: booking._id,
    customerName: booking.customerName,
    customerPhone: booking.customerPhone,
    vehicleName,
    bookingStatus: status,
    channel: "SMS (Simulated)",
    deliveryStatus: "Simulated",
    message: messages[status]
  });
};

// Approve, reject or cancel a booking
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

    if (
      booking.status === "Cancelled" ||
      booking.status === "Rejected"
    ) {
      return res.status(400).json({
        success: false,
        message: "This booking is already closed and cannot be updated."
      });
    }

    if (booking.status === status) {
      return res.status(400).json({
        success: false,
        message: `This booking is already ${status.toLowerCase()}.`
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

    // Create a simulated SMS notification.
    // A notification failure must not undo the booking status update.
    let notificationCreated = false;

    try {
      const vehicleName =
        updatedBooking.vehicle?.name ||
        updatedBooking.vehicle?.model ||
        "your selected vehicle";

      await createStatusNotification(
        updatedBooking,
        vehicleName,
        status
      );

      notificationCreated = true;
    } catch (notificationError) {
      console.error(
        "REVORA simulated notification creation failed:",
        notificationError.message
      );
    }

    res.status(200).json({
      success: true,
      message: `Booking ${status.toLowerCase()} successfully.`,
      booking: updatedBooking,
      notificationCreated
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to update booking status.",
      error: error.message
    });
  }
};