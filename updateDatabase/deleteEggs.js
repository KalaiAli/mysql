import express from "express";
import db from "../database.js";

const router = express.Router();

// Delete Eggs product
router.delete("/delete-eggs", async (req, res) => {
  try {
    const [result] = await db.query(
      `DELETE FROM Products
       WHERE ProductName = ?`,
      ["Eggs"],
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Eggs product not found",
      });
    }

    res.status(200).json({
      message: "Eggs deleted successfully",
    });
  } catch (error) {
    console.error("Delete Eggs Error:", error.message);

    res.status(500).json({
      message: "Internal Server Error",
      error: error.message,
    });
  }
});

export default router;
