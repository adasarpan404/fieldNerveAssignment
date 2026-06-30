const express = require("express");
const {
  isValidEmail,
  vendorCategoryEnum,
  vendorStatusEnum,
} = require("../utils/constants");
const prisma = require("../utils/prisma");
/**
 *
 * @param {express.Request} req
 * @param {express.Response} res
 * @param {express.NextFunction} next
 * @description Creates a new vendor
 */
const createVendor = async (req, res, next) => {
  try {
    const {
      name,
      email,
      phone,
      type,
      category,
      contactDetails,
      operatingLocation,
      rating,
      status,
      experience,
    } = req.body;

    if (!name || !email || !phone || !type || !category) {
      return res.status(400).json({ error: "All fields are required" });
    }

    if (!isValidEmail(email)) {
      return res.status(400).json({ error: "Invalid email format" });
    }

    if (!vendorCategoryEnum.includes(category)) {
      return res.status(400).json({ error: "Invalid category" });
    }

    if (!vendorStatusEnum.includes(status)) {
      return res.status(400).json({ error: "Invalid status" });
    }

    const existingVendorObj = await prisma.vendor.findUnique({
      where: { email, userId: req.userId },
    });

    if (existingVendorObj) {
      return res
        .status(400)
        .json({ error: "Vendor with this email already exists" });
    }

    const vendor = await prisma.vendor.create({
      data: {
        name,
        email,
        phone,
        type,
        category,
        contactDetails,
        operatingLocation,
        rating,
        status,
        experience,
        userId: req.userId,
      },
    });
    return res.status(201).json(vendor);
  } catch (error) {
    console.log(error);
    return res.status(500).json({ error: "Internal Server Error" });
  }
};

/**
 *
 * @param {express.Request} req
 * @param {express.Response} res
 * @param {express.NextFunction} next
 * @description Updates an existing vendor
 */
const updateVendor = async (req, res, next) => {
  try {
    const { id } = req.params;
    const {
      name,
      email,
      phone,
      type,
      category,
      contactDetails,
      operatingLocation,
      rating,
      status,
      experience,
    } = req.body;

    if (!name || !email || !phone || !type || !category) {
      return res.status(400).json({ error: "All fields are required" });
    }

    if (!isValidEmail(email)) {
      return res.status(400).json({ error: "Invalid email format" });
    }

    if (!vendorCategoryEnum.includes(category)) {
      return res.status(400).json({ error: "Invalid category" });
    }

    if (!vendorStatusEnum.includes(status)) {
      return res.status(400).json({ error: "Invalid status" });
    }

    const existingVendorObj = await prisma.vendor.findUnique({
      where: { id: Number(id), userId: req.userId },
    });

    if (!existingVendorObj) {
      return res.status(404).json({ error: "Vendor not found" });
    }

    const vendor = await prisma.vendor.update({
      where: { id: Number(id) },
      data: {
        name,
        email,
        phone,
        type,
        category,
        contactDetails,
        operatingLocation,
        rating,
        status,
        experience,
      },
    });
    return res.status(200).json(vendor);
  } catch (error) {
    console.log(error);
    return res.status(500).json({ error: "Internal Server Error" });
  }
};

/**
 *
 * @param {express.Request} req
 * @param {express.Response} res
 * @param {express.NextFunction} next
 * @description deletes an existing vendor
 */
const deleteVendor = async (req, res, next) => {
  try {
    const { id } = req.params;
    await prisma.vendor.delete({
      where: { id: Number(id), userId: req.userId },
    });
    return res.status(204).send();
  } catch (error) {
    return res.status(500).json({ error: "Internal Server Error" });
  }
};

/**
 *
 * @param {express.Request} req
 * @param {express.Response} res
 * @param {express.NextFunction} next
 * @description get all vendors
 */
const getAllVendors = async (req, res, next) => {
  try {
    const vendors = await prisma.vendor.findMany({
      where: { userId: req.userId },
    });
    return res.status(200).json(vendors);
  } catch (error) {
    return res.status(500).json({ error: "Internal Server Error" });
  }
};

/**
 *
 * @param {express.Request} req
 * @param {express.Response} res
 * @param {express.NextFunction} next
 * @description get vendor details
 */
const getVendorDetail = async (req, res, next) => {
  try {
    const { id } = req.params;
    const vendor = await prisma.vendor.findUnique({
      where: { id: Number(id), userId: req.userId },
    });
    if (!vendor) {
      return res.status(404).json({ error: "Vendor not found" });
    }
    return res.status(200).json(vendor);
  } catch (error) {
    return res.status(500).json({ error: "Internal Server Error" });
  }
};

/**
 *
 * @param {express.Request} req
 * @param {express.Response} res
 * @param {express.NextFunction} next
 * @description Upload a vendor document
 */
const uploadVendorDocument = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { documentType, documentUrl, UID } = req.body;

    if (!documentType || (!documentUrl && !UID)) {
      return res.status(400).json({
        error:
          "Document type is required, and either UID or document URL must be provided.",
      });
    }

    const vendor = await prisma.vendor.findUnique({
      where: { id: Number(id) },
    });

    if (!vendor) {
      return res.status(404).json({ error: "Vendor not found" });
    }

    const vendorDocument = await prisma.vendorDocument.create({
      data: {
        vendorId: Number(id),
        documentType,
        documentUrl,
        UID,
      },
    });
    return res.status(201).json(vendorDocument);
  } catch (error) {
    return res.status(500).json({ error: "Internal Server Error" });
  }
};

const updateVendorDocumentsWithType = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { documentType, documentUrl, UID } = req.body;

    if (!documentType || (!documentUrl && !UID)) {
      return res.status(400).json({
        error:
          "Document type is required, and either UID or document URL must be provided.",
      });
    }

    const vendorDocument = await prisma.vendorDocument.update({
      where: { id: Number(id) },
      data: {
        documentType,
        documentUrl,
        UID,
      },
    });
    return res.status(200).json(vendorDocument);
  } catch (error) {
    console.log(error);
    return res.status(500).json({ error: "Internal Server Error" });
  }
};

const getVendorDocuments = async (req, res, next) => {
  try {
    const { id } = req.params;
    const vendorDocuments = await prisma.vendorDocument.findMany({
      where: { vendorId: Number(id) },
    });
    return res.status(200).json(vendorDocuments);
  } catch (error) {
    return res.status(500).json({ error: "Internal Server Error" });
  }
};

module.exports = {
  createVendor,
  updateVendor,
  deleteVendor,
  getAllVendors,
  getVendorDetail,
  uploadVendorDocument,
  updateVendorDocumentsWithType,
  getVendorDocuments,
};
