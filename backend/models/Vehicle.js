
import mongoose from "mongoose";

const vehicleSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
    },
    brand: {
      type: String,
      required: true,
    },
    model: {
      type: String,
      required: true,
    },
    vehicleType: {
      type: String,
      enum: ["Car", "Bike"],
      required: true,
    },
    category: {
      type: String,
      required: true,
    },
    variant: {
      type: String,
      default: "",
    },
    color: {
      type: String,
      default: "",
    },
    pricePerDay: {
      type: Number,
      required: true,
      min: 0,
    },
    seats: {
      type: Number,
      default: 2,
    },
    fuelType: {
      type: String,
      default: "Petrol",
    },
    transmission: {
      type: String,
      enum: ["Automatic", "Manual", "N/A"],
      default: "N/A",
    },
    image: {
      type: String,
      required: true,
    },
    tag: {
      type: String,
      default: "",
    },
    description: {
      type: String,
      default: "",
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

const Vehicle = mongoose.model("Vehicle", vehicleSchema);

export default Vehicle;
