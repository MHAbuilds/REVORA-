
import express from "express";
import optionalCustomerAuth from "../middleware/optionalCustomerAuth.js";
import {
  checkAvailability,
  createBooking
} from "../controllers/bookingController.js";

const router = express.Router();

router.get("/availability", checkAvailability);
router.post("/", optionalCustomerAuth, createBooking);
export default router;
