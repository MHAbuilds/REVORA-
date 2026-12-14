
import express from "express";
import customerAuth from "../middleware/customerAuth.js";
import {
  registerCustomer,
  loginCustomer,
  getCustomerProfile,
  getCustomerBookings,
  cancelCustomerBooking
} from "../controllers/customerController.js";

const router = express.Router();

router.post("/register", registerCustomer);
router.post("/login", loginCustomer);

router.use(customerAuth);

router.get("/me", getCustomerProfile);
router.get("/bookings", getCustomerBookings);
router.patch("/bookings/:bookingId/cancel", cancelCustomerBooking);

export default router;
