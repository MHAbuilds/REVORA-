import mongoose from "mongoose";
import Booking from "../models/Booking.js";
import Vehicle from "../models/Vehicle.js";
import Customer from "../models/Customer.js";
import { sendBookingNotification } from "../utils/sendBookingNotification.js";

const DAY_IN_MS = 24 * 60 * 60 * 1000;

const parseDate = (value) => {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return null;
  }

  const date = new Date(`${value}T00:00:00.000Z`);

  if (
    Number.isNaN(date.getTime()) ||
    date.toISOString().slice(0, 10) !== value
  ) {
    return null;
  }

  return date;
};

const getBookingDates = (pickupDate, returnDate) => {
  const start = parseDate(pickupDate);
  const end = parseDate(returnDate);

  if (!start || !end || end <= start) {
    return null;
  }

  const totalDays = Math.round((end - start) / DAY_IN_MS);

  return { start, end, totalDays };
};

const findConflictingBooking = (vehicleId, start, end) => {
  return Booking.findOne({
    vehicle: vehicleId,
    status: { $nin: ["Cancelled", "Rejected"] },
    pickupDate: { $lt: end },
    returnDate: { $gt: start }
  });
};

// Validate pickup location
const validatePickupLocation = (location) => {
  if (!location || typeof location !== "object") {
    return null;
  }

  const address =
    typeof location.address === "string"
      ? location.address.trim()
      : "";

  const latitude = Number(location.latitude);
  const longitude = Number(location.longitude);

  if (
    !address ||
    address.length > 500 ||
    !Number.isFinite(latitude) ||
    !Number.isFinite(longitude) ||
    latitude < -90 ||
    latitude > 90 ||
    longitude < -180 ||
    longitude > 180
  ) {
    return null;
  }

  return {
    address,
    latitude,
    longitude
  };
};

// GET /api/bookings/availability
export const checkAvailability = async (req, res) => {
  try {
    const { vehicleId, pickupDate, returnDate } = req.query;

    if (!mongoose.Types.ObjectId.isValid(vehicleId || "")) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid vehicle ID."
      });
    }

    const dates = getBookingDates(pickupDate, returnDate);

    if (!dates) {
      return res.status(400).json({
        success: false,
        message:
          "Please provide valid pickup and return dates. Return date must be after pickup date."
      });
    }

    const vehicle = await Vehicle.findOne({
      _id: vehicleId,
      isActive: true
    });

    if (!vehicle) {
      return res.status(404).json({
        success: false,
        message: "Vehicle not found or unavailable."
      });
    }

    const conflict = await findConflictingBooking(
      vehicleId,
      dates.start,
      dates.end
    );

    return res.status(200).json({
      success: true,
      available: !conflict,
      vehicle: vehicle.name,
      totalDays: dates.totalDays,
      pricePerDay: vehicle.pricePerDay,
      estimatedTotal: dates.totalDays * vehicle.pricePerDay,
      message: conflict
        ? "Sorry, this vehicle is already booked for the selected dates."
        : "Great! This vehicle is available for your selected dates."
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to check availability.",
      error: error.message
    });
  }
};

// POST /api/bookings
export const createBooking = async (req, res) => {
  try {
    const {
      vehicleId,
      customerName,
      customerEmail,
      customerPhone,
      pickupDate,
      returnDate,
      pickupLocation
    } = req.body;

    const validPickupLocation = validatePickupLocation(pickupLocation);

    if (!validPickupLocation) {
      return res.status(400).json({
        success: false,
        message: "Please select a valid pickup location using the map."
      });
    }

    // Find logged-in customer, if authenticated
    let linkedCustomer = null;

    if (req.customer?.id) {
      linkedCustomer = await Customer.findById(req.customer.id);

      if (!linkedCustomer) {
        return res.status(401).json({
          success: false,
          message: "Customer account not found. Please log in again."
        });
      }
    }

    // Validate vehicle
    if (!mongoose.Types.ObjectId.isValid(vehicleId || "")) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid vehicle ID."
      });
    }

    // Validate customer details for guest bookings
    if (
      !linkedCustomer &&
      (!customerName?.trim() ||
        !customerEmail?.trim() ||
        !customerPhone?.trim())
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide valid vehicle and customer details."
      });
    }

    const dates = getBookingDates(pickupDate, returnDate);

    if (!dates) {
      return res.status(400).json({
        success: false,
        message:
          "Please provide valid pickup and return dates. Return date must be after pickup date."
      });
    }

    // Find active vehicle
    const vehicle = await Vehicle.findOne({
      _id: vehicleId,
      isActive: true
    });

    if (!vehicle) {
      return res.status(404).json({
        success: false,
        message: "Vehicle not found or unavailable."
      });
    }

    // Check booking availability
    const conflict = await findConflictingBooking(
      vehicleId,
      dates.start,
      dates.end
    );

    if (conflict) {
      return res.status(409).json({
        success: false,
        message:
          "This vehicle is already booked for the selected dates. Please choose different dates."
      });
    }

    // Calculate total on the server
    const totalAmount = dates.totalDays * vehicle.pricePerDay;

    // Save booking first
    const booking = await Booking.create({
      vehicle: vehicle._id,
      customer: linkedCustomer?._id || null,

      customerName: linkedCustomer
        ? linkedCustomer.name
        : customerName.trim(),

      customerEmail: linkedCustomer
        ? linkedCustomer.email
        : customerEmail.trim().toLowerCase(),

      customerPhone: linkedCustomer
        ? linkedCustomer.phone
        : customerPhone.trim(),

      pickupDate: dates.start,
      returnDate: dates.end,
      pickupLocation: validPickupLocation,
      totalDays: dates.totalDays,
      totalAmount,
      status: "Pending"
    });

    // Send admin notification without affecting the saved booking
    try {
      await sendBookingNotification({ booking, vehicle });
    } catch (emailError) {
      console.error(
        "REVORA admin booking email failed:",
        emailError.message
      );
    }

    return res.status(201).json({
      success: true,
      message: "Your booking request has been submitted successfully!",
      booking
    });
  } catch (error) {
    console.error("Create booking error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to create booking.",
      error: error.message
    });
  }
};