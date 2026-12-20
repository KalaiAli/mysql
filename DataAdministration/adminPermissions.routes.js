import express from "express";
import db from "../database.js";

const router = express.Router();

// Protect all permission-management endpoints
router.use((req, res, next) => {
  const adminKey = req.headers["x-admin-key"];

  if (!process.env.ADMIN_API_KEY || adminKey !== process.env.ADMIN_API_KEY) {
    return res.status(403).json({
      message: "Access denied. Admin authentication required.",
    });
  }

  next();
});

// 14. Create user and grant SELECT, INSERT, UPDATE
router.post("/create-user", async (req, res) => {
  try {
    const password = process.env.STORE_MANAGER_PASSWORD;

    if (!password) {
      return res.status(500).json({
        message: "Store manager password is not configured.",
      });
    }

    await db.query(
      `CREATE USER IF NOT EXISTS 'store_manager'@'localhost'
       IDENTIFIED BY ?`,
      [password],
    );

    await db.query(
      `GRANT SELECT, INSERT, UPDATE
       ON stock.*
       TO 'store_manager'@'localhost'`,
    );

    res.status(201).json({
      message: "store_manager created and permissions granted successfully",
      permissions: ["SELECT", "INSERT", "UPDATE"],
      database: "stock",
    });
  } catch (error) {
    console.error(error.message);

    res.status(500).json({
      message: "Failed to create user or grant permissions",
      error: error.message,
    });
  }
});

// 15. Revoke UPDATE permission
router.post("/revoke-update", async (req, res) => {
  try {
    await db.query(
      `REVOKE UPDATE
       ON stock.*
       FROM 'store_manager'@'localhost'`,
    );

    res.status(200).json({
      message: "UPDATE permission revoked successfully",
    });
  } catch (error) {
    console.error(error.message);

    res.status(500).json({
      message: "Failed to revoke UPDATE permission",
      error: error.message,
    });
  }
});

// 16. Grant DELETE permission only on Sales table
router.post("/grant-delete-sales", async (req, res) => {
  try {
    await db.query(
      `GRANT DELETE
       ON stock.Sales
       TO 'store_manager'@'localhost'`,
    );

    res.status(200).json({
      message: "DELETE permission granted on Sales table successfully",
    });
  } catch (error) {
    console.error(error.message);

    res.status(500).json({
      message: "Failed to grant DELETE permission",
      error: error.message,
    });
  }
});

export default router;
