const express = require("express");
const vendorController = require("../controller/vendor.controller");
const router = express.Router();

router
  .route("/")
  .post(vendorController.createVendor)
  .get(vendorController.getAllVendors);

router
  .route("/:id")
  .get(vendorController.getVendorDetail)
  .put(vendorController.updateVendor)
  .delete(vendorController.deleteVendor);

router
  .route("/:id/documents")
  .post(vendorController.uploadVendorDocument)
  .get(vendorController.getVendorDocuments)
  .put(vendorController.updateVendorDocumentsWithType);

module.exports = router;
