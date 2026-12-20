import db from "../database.js";
import express from "express";

const router = express.Router();

// Add Category column to Products table

router.patch("/add-category-field", async (req, res) => {
  try {
    await db.query("ALTER TABLE Products ADD COLUMN Category VARCHAR(100)");

    res.status(200).json({
      message: "Category column added successfully",
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      message: "Internal Server Error",
    });
  }
});
// Remove Category column from Products table
router.delete("/remove-category-field", async (req, res) => {
  try {
    const [columns] = await db.query(
      "SHOW COLUMNS FROM Products LIKE 'Category'",
    );

    if (columns.length === 0) {
      return res.status(404).json({
        message: "Category column does not exist",
      });
    }

    await db.query(
      "ALTER TABLE Products DROP COLUMN Category",
    );

    res.status(200).json({
      message: "Category column removed successfully",
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      message: "Internal Server Error",
    });
  }
});

// Add NOT NULL constraint to ProductName
router.patch("/product-name-not-null", async (req, res) => {
  try {
    const [columns] = await db.query(
      "SHOW COLUMNS FROM Products LIKE 'ProductName'",
    );

    // Check if ProductName exists
    if (columns.length === 0) {
      return res.status(404).json({
        message: "ProductName column does not exist",
      });
    }

    await db.query(
      "ALTER TABLE Products MODIFY COLUMN ProductName VARCHAR(100) NOT NULL",
    );
     //  to remove if exist 
    // await db.query(
    //   "ALTER TABLE Products MODIFY COLUMN ProductName VARCHAR(100) NULL",
    // );



    res.status(200).json({
      message: "ProductName NOT NULL constraint added successfully",
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      message: "Internal Server Error",
      error: error.message,
    });
  }
});

export default router;

