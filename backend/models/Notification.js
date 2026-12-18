import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema(
  {
    booking: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Booking",
      required: true
    },
    customerName: {
      type: String,
      required: true,
      trim: true
    },
    customerPhone: {
      type: String,
      required: true,
      trim: true
    },
    vehicleName: {
      type: String,
      default: "Vehicle"
    },
    bookingStatus: {
      type: String,
      enum: ["Confirmed", "Rejected", "Cancelled"],
      required: true
    },
    channel: {
      type: String,
      default: "SMS (Simulated)"
    },
    deliveryStatus: {
      type: String,
      default: "Simulated"
    },
    message: {
      type: String,
      required: true
    }
  },
  {
    timestamps: true
  }
);

const Notification = mongoose.model("Notification", notificationSchema);

export default Notification;