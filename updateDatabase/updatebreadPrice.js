import express from "express";
import db from "../database.js";

const router = express.Router();

// Update Bread price to 25.00
router.patch("/update-bread-price", async (req, res) => {
  try {
    const [result] = await db.query(
      `UPDATE Products
       SET Price = ?
       WHERE ProductName = ?`,
      [25.0, "Bread"],
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Bread product not found",
      });
    }

    res.status(200).json({
      message: "Bread price updated successfully",
      newPrice: 25.0,
    });
  } catch (error) {
    console.error("Update Bread Price Error:", error.message);

    res.status(500).json({
      message: "Internal Server Error",
      error: error.message,
    });
  }
});

export default router;
