import db from "../database.js";
import express from "express";

const router = express.Router();

// ALTER ContactNumber column
router.patch("/alter-contact-number", async (req, res) => {
  try {
    const [columns] = await db.query(
      "SHOW COLUMNS FROM Suppliers LIKE 'ContactNumber'",
    );

    if (columns.length === 0) {
      return res.status(404).json({
        message: "ContactNumber column does not exist",
      });
    }

    await db.query(
      "ALTER TABLE Suppliers MODIFY COLUMN ContactNumber VARCHAR(15)",
    );

    res.status(200).json({
      message: "ContactNumber modified to VARCHAR(15) successfully",
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      message: "Internal Server Error",
    });
  }
});

export default router;
