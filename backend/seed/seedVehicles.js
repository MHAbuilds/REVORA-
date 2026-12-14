
import dotenv from "dotenv";
import mongoose from "mongoose";
import connectDB from "../config/db.js";
import Vehicle from "../models/Vehicle.js";

dotenv.config();

const vehicles = [
  // CARS (8)

  {
    name: "Mahindra Thar ROXX Stealth Black",
    slug: "thar-black",
    brand: "Mahindra",
    model: "Thar ROXX",
    vehicleType: "Car",
    category: "SUV",
    variant: "4x4",
    color: "Stealth Black",
    pricePerDay: 5500,
    seats: 5,
    fuelType: "Diesel",
    transmission: "Automatic",
    image: "/images/vehicles/thar-roxx-black.jpg",
    tag: "POPULAR",
    description: "Experience the bold Mahindra Thar ROXX in Stealth Black."
  },
  {
    name: "Toyota Fortuner",
    slug: "toyota-fortuner",
    brand: "Toyota",
    model: "Fortuner",
    vehicleType: "Car",
    category: "SUV",
    variant: "4x4",
    color: "White",
    pricePerDay: 8500,
    seats: 7,
    fuelType: "Diesel",
    transmission: "Automatic",
    image: "/images/vehicles/fortuner.jpg",
    tag: "POPULAR",
    description: "A powerful and spacious SUV for comfortable journeys."
  },
  {
    name: "Land Rover Defender",
    slug: "land-rover-defender",
    brand: "Land Rover",
    model: "Defender",
    vehicleType: "Car",
    category: "Luxury",
    variant: "110",
    color: "Grey",
    pricePerDay: 15000,
    seats: 5,
    fuelType: "Diesel",
    transmission: "Automatic",
    image: "/images/vehicles/defender.jpg",
    tag: "LUXURY",
    description: "Enjoy a premium driving experience with the iconic Defender."
  },
  {
    name: "Hyundai i20 Sunroof",
    slug: "hyundai-i20-sunroof",
    brand: "Hyundai",
    model: "i20",
    vehicleType: "Car",
    category: "Hatchback",
    variant: "Asta with Sunroof",
    color: "White",
    pricePerDay: 2100,
    seats: 5,
    fuelType: "Petrol",
    transmission: "Manual",
    image: "/images/vehicles/i20.jpg",
    tag: "SUNROOF",
    description: "A stylish hatchback with a sunroof for city drives."
  },
  {
    name: "Maruti Suzuki Baleno Automatic",
    slug: "baleno-automatic",
    brand: "Maruti Suzuki",
    model: "Baleno",
    vehicleType: "Car",
    category: "Hatchback",
    variant: "Automatic",
    color: "Blue",
    pricePerDay: 2300,
    seats: 5,
    fuelType: "Petrol",
    transmission: "Automatic",
    image: "/images/vehicles/baleno.jpg",
    tag: "AUTOMATIC",
    description: "A comfortable automatic hatchback for everyday travel."
  },
  {
    name: "Hyundai Creta Automatic",
    slug: "hyundai-creta-automatic",
    brand: "Hyundai",
    model: "Creta",
    vehicleType: "Car",
    category: "SUV",
    variant: "Automatic",
    color: "White",
    pricePerDay: 3500,
    seats: 5,
    fuelType: "Petrol",
    transmission: "Automatic",
    image: "/images/vehicles/creta.jpg",
    tag: "AUTOMATIC",
    description: "A modern SUV offering comfort and convenience."
  },
  {
    name: "Kia Seltos Automatic",
    slug: "kia-seltos-automatic",
    brand: "Kia",
    model: "Seltos",
    vehicleType: "Car",
    category: "SUV",
    variant: "Automatic",
    color: "Grey",
    pricePerDay: 3500,
    seats: 5,
    fuelType: "Petrol",
    transmission: "Automatic",
    image: "/images/vehicles/seltos.jpg",
    tag: "AUTOMATIC",
    description: "A stylish SUV suitable for city and highway journeys."
  },

  // BIKES (5)

  {
    name: "Hero Xpulse 200 4V",
    slug: "hero-xpulse-200-4v",
    brand: "Hero",
    model: "Xpulse 200 4V",
    vehicleType: "Bike",
    category: "Adventure Bike",
    variant: "4V",
    color: "White",
    pricePerDay: 1200,
    seats: 2,
    fuelType: "Petrol",
    transmission: "N/A",
    image: "/images/vehicles/xpulse.jpg",
    tag: "ADVENTURE",
    description: "An adventure motorcycle made for exploring new roads."
  },
  {
    name: "Royal Enfield Himalayan 450",
    slug: "himalayan-450",
    brand: "Royal Enfield",
    model: "Himalayan 450",
    vehicleType: "Bike",
    category: "Adventure Bike",
    variant: "450",
    color: "Grey",
    pricePerDay: 2300,
    seats: 2,
    fuelType: "Petrol",
    transmission: "N/A",
    image: "/images/vehicles/himalayan-450.jpg",
    tag: "ADVENTURE",
    description: "A capable adventure motorcycle for long-distance rides."
  },
  {
    name: "Jawa 42",
    slug: "jawa-42",
    brand: "Jawa",
    model: "42",
    vehicleType: "Bike",
    category: "Roadster",
    variant: "42",
    color: "Black",
    pricePerDay: 1500,
    seats: 2,
    fuelType: "Petrol",
    transmission: "N/A",
    image: "/images/vehicles/jawa-42.jpg",
    tag: "",
    description: "A retro-inspired motorcycle with a distinctive roadster style."
  },
  {
    name: "Royal Enfield Classic 350",
    slug: "royal-enfield-classic-350",
    brand: "Royal Enfield",
    model: "Classic 350",
    vehicleType: "Bike",
    category: "Cruiser",
    variant: "Classic 350",
    color: "Black",
    pricePerDay: 1500,
    seats: 2,
    fuelType: "Petrol",
    transmission: "N/A",
    image: "/images/vehicles/classic-350.jpg",
    tag: "POPULAR",
    description: "A timeless motorcycle for relaxed rides."
  },
  {
    name: "Triumph Speed 400",
    slug: "triumph-speed-400",
    brand: "Triumph",
    model: "Speed 400",
    vehicleType: "Bike",
    category: "Premium Roadster",
    variant: "400",
    color: "Red",
    pricePerDay: 2500,
    seats: 2,
    fuelType: "Petrol",
    transmission: "N/A",
    image: "/images/vehicles/triumph-speed-400.jpg",
    tag: "PREMIUM",
    description: "A premium roadster with modern styling and performance."
  },
  {
    name: "Kawasaki Ninja 300",
    slug: "kawasaki-ninja-300",
    brand: "Kawasaki",
    model: "Ninja 300",
    vehicleType: "Bike",
    category: "Sport Bike",
    variant: "300",
    color: "Green",
    pricePerDay: 3000,
    seats: 2,
    fuelType: "Petrol",
    transmission: "N/A",
    image: "/images/vehicles/ninja-300.jpg",
    tag: "SPORT",
    description: "A sporty motorcycle designed for an exciting ride."
  }
];

const seedVehicles = async () => {
  try {
    await connectDB();

    // Remove the three vehicles you decided to drop.
    await Vehicle.deleteMany({
      slug: {
        $in: ["thar-olive-green", "honda-city", "volvo-xc60"]
      }
    });

    // Add new vehicles or update existing ones.
    for (const vehicle of vehicles) {
      await Vehicle.updateOne(
        { slug: vehicle.slug },
        { $set: { ...vehicle, isActive: true } },
        { upsert: true, runValidators: true }
      );
    }

    console.log("REVORA fleet updated successfully!");
    console.log(`Total vehicles: ${vehicles.length}`);
    console.log("Cars: 8 | Bikes: 5");
  } catch (error) {
    console.error("Vehicle seeding failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
};

seedVehicles();
