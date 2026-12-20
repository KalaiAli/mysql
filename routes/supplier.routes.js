import express from "express";
import db from "../database.js";

const router = express.Router();

// CREATE supplier
router.post("/", async (req, res) => {
  try {
    const { supplierName, contactNumber } = req.body;

    if (!supplierName || !sontactNumber) {
      return res.status(400).json({
        message: "SupplierName and ContactNumber are required",
      });
    }

    const [result] = await db.query(
      "INSERT INTO Suppliers (supplierName, contactNumber) VALUES (?, ?)",
      [supplierName, contactNumber],
    );

    res.status(201).json({
      message: "Supplier created successfully",
      supplierId: result.insertId,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      message: "Internal Server Error",
    });
  }
});

// READ all suppliers
router.get("/", async (req, res) => {
  try {
    const [result] = await db.query("SELECT * FROM Suppliers");

    res.status(200).json({
      suppliers: result,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      message: "Internal Server Error",
    });
  }
});

// Update Supplier Data
router.patch("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { contactNumber, supplierName } = req.body;

    if (supplierName === undefined && contactNumber === undefined) {
      return res.status(400).json({
        message: "Please provide supplier Name or contactNumber",
      });
    }

    const [result] = await db.query(
      `UPDATE Suppliers
       SET contactNumber = COALESCE(?, contactNumber),
           supplierName = COALESCE(?, supplierName)
       WHERE ID = ?`,
      [contactNumber ?? null, supplierName ?? null, id],
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Supplier not found or no changes made",
      });
    }

    res.status(200).json({
      message: "Supplier updated successfully",
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      message: "Internal Server Error",
    });
  }
});
// DELETE supplier
router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const [result] = await db.query("DELETE FROM Suppliers WHERE ID = ?", [id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Supplier not found",
      });
    }

    res.status(200).json({
      message: "Supplier deleted successfully",
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      message: "Internal Server Error",
    });
  }
});

export default router;
