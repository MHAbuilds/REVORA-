
import express from "express";

const router = express.Router();

router.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Welcome to Revora API!",
    status: "Backend is running successfully",
  });
});

export default router;
