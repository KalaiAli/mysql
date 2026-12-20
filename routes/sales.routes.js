import express from "express";
import db from "../database.js";

const router = express.Router();

// Record a sale
router.post("/", async (req, res) => {
  try {
    const { productId, QuantitySold, saleDate } = req.body;

    // Validate required fields
    if (!productId || QuantitySold == null || !saleDate) {
      return res.status(400).json({
        message: "Product ID, Quantity and Sale Date are required",
      });
    }
    // Validate quantity
    if (QuantitySold <= 0) {
      return res.status(400).json({
        message: "Quantity sold must be greater than zero",
      });
    }

    // Start Check whether Product exists
    const [product] = await db.query(
      "SELECT ID ,stockQuantity FROM products WHERE ID = ?",
      [productId],
    );

    if (product.length === 0) {
      return res.status(404).json({
        message: "product does not exist",
      });
    }

    const { stockQuantity } = product[0];
    console.log(stockQuantity);

    if (QuantitySold > stockQuantity) {
      return res.status(400).json({
        message: "Insufficient stock",
      });
    }

    return;
    // End  Check whether Product exists

    const [result] = await db.query(
      `INSERT INTO sales
      (QuantitySold, saleDate, productId)
      VALUES (?, ?, ?)`,
      [QuantitySold, saleDate, productId],
    );

    res.status(201).json({
      message: "sale recorded successfully",
      saleID: result.insertId,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      message: "Internal Server Error",
    });
  }
});

// READ all Sales
router.get("/", async (req, res) => {
  try {
    const [result] = await db.query("SELECT * FROM sales");

    res.status(200).json({
      sales: result,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      message: "Internal Server Error",
    });
  }
});

// Retrieve Product by ID
router.get("/products/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const [result] = await db.query("SELECT * FROM sales WHERE productId = ?", [
      id,
    ]);

    if (result.length === 0) {
      return res.status(404).json({
        message: "No Sales Found For This Product",
      });
    }

    res.status(200).json({
      Sales: result[0],
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      message: "Internal Server Error",
    });
  }
});

// UPDATE Product Data
router.put("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { productNamme, price, stockQuantity, supplierId } = req.body;

    //  Start Check whether supplier exists
    if (supplierId !== undefined && supplierId !== null) {
      const [supplier] = await db.query(
        "SELECT ID FROM Suppliers WHERE ID = ?",
        [supplierId],
      );

      if (supplier.length === 0) {
        return res.status(404).json({
          message: "Supplier does not exist",
        });
      }
    }
    // end  Check whether supplier exists
    let queryInfo = `UPDATE PRODUCTS
                    SET productname = COALESCE(?, productName),
                    price = COALESCE(?, price),
                    stockQuantity = COALESCE(?, stockQuantity),
                    supplierId = COALESCE(?, supplierId)
                    WHERE ID = ?`;

    const [result] = await db.query(queryInfo, [
      productNamme ?? null,
      price ?? null,
      stockQuantity ?? null,
      supplierId ?? null,
      id,
    ]);

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    res.status(200).json({
      message: "Product updated successfully",
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      message: "Internal Server Error",
    });
  }
});

// DELETE a product
router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const [result] = await db.query("DELETE FROM products WHERE ID = ?", [id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    res.status(200).json({
      message: "Product deleted successfully",
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      message: "Internal Server Error",
    });
  }
});

// Get total quantity sold for each product
router.get("/total-quantity-sold", async (req, res) => {
  try {
    const [result] = await db.query(
      `SELECT 
         Products.ID,
         Products.ProductName,
         SUM(Sales.QuantitySold) AS TotalQuantitySold
         FROM Products , Sales
         where  Products.ID = Sales.ProductId
         GROUP BY Products.ID, Products.ProductName`,
    );

    res.status(200).json({
      message: "Sales report retrieved successfully",
      report: result,
    });
  } catch (error) {
    console.error("Sales Report Error:", error.message);

    res.status(500).json({
      message: "Internal Server Error",
      error: error.message,
    });
  }
});





export default router;

