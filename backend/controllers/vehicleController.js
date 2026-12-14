
import mongoose from "mongoose";
import Vehicle from "../models/Vehicle.js";

export const getVehicles = async (req, res) => {
  try {
    const { type, category, search } = req.query;

    const filter = { isActive: true };

    if (type && type !== "All") {
      filter.vehicleType = type;
    }

    if (category && category !== "All") {
      filter.category = category;
    }

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { brand: { $regex: search, $options: "i" } },
        { model: { $regex: search, $options: "i" } },
      ];
    }

    const vehicles = await Vehicle.find(filter).sort({ createdAt: 1 });

    res.status(200).json({
      success: true,
      count: vehicles.length,
      vehicles,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to fetch vehicles",
    });
  }
};

export const getVehicleById = async (req, res) => {
  try {
    const { id } = req.params;

    const vehicle = mongoose.isValidObjectId(id)
      ? await Vehicle.findOne({ _id: id, isActive: true })
      : await Vehicle.findOne({ slug: id, isActive: true });

    if (!vehicle) {
      return res.status(404).json({
        success: false,
        message: "Vehicle not found",
      });
    }

    res.status(200).json({
      success: true,
      vehicle,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to fetch vehicle",
    });
  }
};
