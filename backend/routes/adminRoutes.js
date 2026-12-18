import express from "express";

import {
  adminLogin,
  getDashboardStats,
  getAllBookings,
  getAllNotifications,
  updateBookingStatus
} from "../controllers/adminController.js";

import adminAuth from "../middleware/adminAuth.js";

const router = express.Router();

// Public admin login
router.post("/login", adminLogin);

// All routes below require admin authentication
router.use(adminAuth);

router.get("/dashboard", getDashboardStats);

router.get("/bookings", getAllBookings);

router.get("/notifications", getAllNotifications);

router.patch("/bookings/:bookingId/status", updateBookingStatus);

export default router;