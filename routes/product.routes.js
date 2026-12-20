import express from "express";
import db from "../database.js";

const router = express.Router();

// CREATE Product
router.post("/", async (req, res) => {
  try {
    const { productName, price, stockQuantity, supplierId } = req.body;

    if (!productName || price == null || stockQuantity == null || !supplierId) {
      return res.status(400).json({
        message: "All fields are required",
      });
    }

    // Start Check whether supplier exists
    const [supplier] = await db.query("SELECT ID FROM Suppliers WHERE ID = ?", [
      supplierId,
    ]);

    if (supplier.length === 0) {
      return res.status(404).json({
        message: "Supplier does not exist",
      });
    }
    // End  Check whether supplier exists

    const [result] = await db.query(
      `INSERT INTO Products
      (ProductName, Price, stockQuantity, supplierId)
      VALUES (?, ?, ?, ?)`,
      [productName, price, stockQuantity, supplierId],
    );

    res.status(201).json({
      message: "Product created successfully",
      productId: result.insertId,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      message: "Internal Server Error",
    });
  }
});

// READ all Products
router.get("/", async (req, res) => {
  try {
    const [result] = await db.query("SELECT * FROM products");

    res.status(200).json({
      products: result,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      message: "Internal Server Error",
    });
  }
});

// Update Bread price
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
        message: "Bread product not found!!!!",
      });
    }

    res.status(200).json({
      message: "Bread price updated successfully",
      newPrice: 25.0,
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      message: "Internal Server Error",
      error: error.message,
    });
  }
});

// Delete Eggs product
router.delete("/delete-eggs", async (req, res) => {
  try {
    const [result] = await db.query(
      "DELETE FROM Products WHERE ProductName = ?",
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
    console.log(error);

    res.status(500).json({
      message: "Internal Server Error",
      error: error.message,
    });
  }
});

// Get product with the highest stock quantity
router.get("/highest-stock", async (req, res) => {
  try {
    const [result] = await db.query(
      `SELECT ID, ProductName, stockQuantity
       FROM Products
       ORDER BY stockQuantity DESC
       LIMIT 1`,
    );

    if (result.length === 0) {
      return res.status(404).json({
        message: "No products found",
      });
    }

    res.status(200).json({
      message: "Product with the highest stock retrieved successfully",
      product: result[0],
    });
  } catch (error) {
    console.error("Highest Stock Error:", error.message);

    res.status(500).json({
      message: "Internal Server Error",
      error: error.message,
    });
  }
});

// Get products that have never been sold
router.get("/never-sold", async (req, res) => {
  try {
    const [result] = await db.query(
      `SELECT Products.ID, Products.ProductName, Products.Price,
              Products.stockQuantity
       FROM Products
       LEFT JOIN Sales
         ON Products.ID = Sales.ProductId
       WHERE Sales.ProductId IS NULL`,
    );

    res.status(200).json({
      message: "Products that have never been sold retrieved successfully",
      totalProducts: result.length,
      products: result,
    });
  } catch (error) {
    console.error("Never Sold Products Error:", error.message);

    res.status(500).json({
      message: "Internal Server Error",
      error: error.message,
    });
  }
});
// Retrieve all sales 
router.get("/sales-report", async (req, res) => {
  try {
    const [sales] = await db.query(
      `SELECT
         Products.ProductName,
         Sales.QuantitySold,
         Sales.SaleDate
       FROM Sales
       INNER JOIN Products
         ON Sales.ProductId = Products.ID`,
    );

    res.status(200).json({
      message: "Sales report retrieved successfully",
      totalSales: sales.length,
      sales,
    });
  } catch (error) {
    console.error(error.message);

    res.status(500).json({
      message: "Internal Server Error",
      error: error.message,
    });
  }
});


// Retrieve Product by ID
router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const [result] = await db.query("SELECT * FROM Products WHERE ID = ?", [
      id,
    ]);

    if (result.length === 0) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    res.status(200).json({
      product: result[0],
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

export default router;
