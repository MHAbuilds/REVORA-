
import express from "express";
import {
  adminLogin,
  getDashboardStats,
  getAllBookings,
  updateBookingStatus
} from "../controllers/adminController.js";
import adminAuth from "../middleware/adminAuth.js";

const router = express.Router();

// Public login route
router.post("/login", adminLogin);

// All routes below require admin authentication
router.use(adminAuth);

router.get("/dashboard", getDashboardStats);
router.get("/bookings", getAllBookings);
router.patch("/bookings/:bookingId/status", updateBookingStatus);

export default router;
