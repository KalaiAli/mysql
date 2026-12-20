import express from "express";

import "dotenv/config";

import salesCrud from "./routes/sales.routes.js";
import productCrud from "./routes/product.routes.js";
import supplierCrud from "./routes/supplier.routes.js";

import alterProduct from "./modifyTablesStructure/modify_Product.routes.js";

import changeContact from "./modifyTablesStructure/changeContactNumber_supplier.js";

import someUpdateAPI from "./updateDatabase/someUpdateAPI.js";

import breadPrice from "./updateDatabase/updatebreadPrice.js";

import deleteEggs from "./updateDatabase/deleteEggs.js";

import adminPermissions from "./DataAdministration/adminPermissions.routes.js";

const app = express();

// Middleware
app.use(express.json());

// Register routes

// Update DataBase
app.use("/refresh", someUpdateAPI);

// Modify Product table structure
app.use("/products", alterProduct);

// change ConactNumber API
app.use("/suppliers", changeContact);

// Update Bread Proce
app.use("/products", breadPrice);

// delete eggs product
app.use("/products", deleteEggs);

// Supplier API
app.use("/suppliers", supplierCrud);

// Product API
app.use("/products", productCrud);

// Sales API
app.use("/sales", salesCrud);

// Administration
app.use("/admin/permissions", adminPermissions);

// Start server
app.listen(3000, () => {
  console.log("Server is running on port 3000");
});
