import express from "express";
import db from "../database.js";

const router = express.Router();

// Initialize suppliers, products, and sales
router.post("/initialize-data", async (req, res) => {
  let connection;

  try {
    connection = await db.getConnection();

    // 1. Disable foreign-key checks
    await connection.query("SET FOREIGN_KEY_CHECKS = 0");

    // 2. Clear existing data
    await connection.query("TRUNCATE TABLE Sales");
    await connection.query("TRUNCATE TABLE Products");
    await connection.query("TRUNCATE TABLE Suppliers");

    // 3. Insert supplier
    const [supplier] = await connection.query(
      `INSERT INTO Suppliers (SupplierName, ContactNumber)
       VALUES (?, ?)`,
      ["FreshFoods", "01001234567"],
    );

    const supplierId = supplier.insertId;

    // 4. Insert products
    const products = [
      ["Milk", 15.0, 50, supplierId],
      ["Bread", 10.0, 30, supplierId],
      ["Eggs", 20.0, 40, supplierId],
    ];

    await connection.query(
      `INSERT INTO Products
       (ProductName, Price, stockQuantity, supplierId)
       VALUES ?`,
      [products],
    );

    // 5. Get Milk ID
    const [milk] = await connection.query(
      `SELECT ID FROM Products
       WHERE ProductName = ? AND supplierId = ?`,
      ["Milk", supplierId],
    );

    const milkId = milk[0].ID;

    // 6. Insert sale
    await connection.query(
      `INSERT INTO Sales (QuantitySold, SaleDate, ProductId)
       VALUES (?, ?, ?)`,
      [2, "2025-05-20", milkId],
    );

    res.status(201).json({
      message: "Data initialized successfully",
      supplierId,
      productsInserted: products.length,
      sale: {
        product: "Milk",
        quantitySold: 2,
        saleDate: "2025-05-20",
      },
    });
  } catch (error) {
    console.error("Initialization Error:", error.message);

    res.status(500).json({
      message: "Internal Server Error",
      error: error.message,
    });
  } finally {
    if (connection) {
      try {
        await connection.query("SET FOREIGN_KEY_CHECKS = 1");
      } finally {
        connection.release();
      }
    }
  }
});

export default router;
