const express = require("express");
const prisma = require("../utils/prisma");
const { ChatGoogleGenerativeAI } = require("@langchain/google-genai");

/**
 *
 * @param {express.Request} req
 * @param {express.Response} res
 * @param {express.NextFunction} next
 * @description Creates a new work requirement
 */
const createWorkReq = async (req, res, next) => {
  try {
    const {
      title,
      category,
      location,
      estimatedValue,
      priority,
      expectedStartDate,
      requiredExperience,
    } = req.body;

    if (
      !title ||
      !category ||
      !location ||
      !estimatedValue ||
      !priority ||
      !expectedStartDate
    ) {
      return res.status(400).json({ error: "All fields are required" });
    }

    const workReq = await prisma.workReq.create({
      data: {
        title,
        category,
        location,
        estimatedValue,
        priority,
        expectedStartDate,
        requiredExperience,
        userId: req.userId,
      },
    });
    return res.status(201).json(workReq);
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
 * @description get all work requirement
 */
const getAllWorkReq = async (req, res, next) => {
  try {
    const workReqs = await prisma.workReq.findMany({
      where: { userId: req.userId },
    });
    return res.status(200).json(workReqs);
  } catch (error) {
    return res.status(500).json({ error: "Internal Server Error" });
  }
};

/**
 *
 * @param {express.Request} req
 * @param {express.Response} res
 * @param {express.NextFunction} next
 * @description get work requirement detail
 */
const getWorkReqDetail = async (req, res, next) => {
  try {
    const { id } = req.params;
    const workReq = await prisma.workReq.findUnique({
      where: { id: Number(id), userId: req.userId },
    });
    if (!workReq) {
      return res.status(404).json({ error: "Work Request not found" });
    }
    return res.status(200).json(workReq);
  } catch (error) {
    return res.status(500).json({ error: "Internal Server Error" });
  }
};

/**
 *
 * @param {express.Request} req
 * @param {express.Response} res
 * @param {express.NextFunction} next
 * @description update the work requirement details
 */
const updateWorkReqDetails = async (req, res, next) => {
  try {
    const { id } = req.params;
    const {
      title,
      category,
      location,
      estimatedValue,
      priority,
      expectedStartDate,
      requiredExperience,
    } = req.body;

    if (
      !title ||
      !category ||
      !location ||
      !estimatedValue ||
      !priority ||
      !expectedStartDate
    ) {
      return res.status(400).json({ error: "All fields are required" });
    }

    const workReq = await prisma.workReq.update({
      where: { id: Number(id), userId: req.userId },
      data: {
        title,
        category,
        location,
        estimatedValue,
        priority,
        expectedStartDate,
        requiredExperience,
      },
    });
    return res.status(200).json(workReq);
  } catch (error) {
    return res.status(500).json({ error: "Internal Server Error" });
  }
};

const deleteWorkReq = async (req, res, next) => {
  try {
    const { id } = req.params;
    await prisma.workReq.delete({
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
 * @description Assign a vendor to a work requirement
 */
const assignVendor = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { vendorId } = req.body;

    if (!vendorId) {
      return res.status(400).json({ error: "Vendor ID is required" });
    }

    const workReq = await prisma.workReq.update({
      where: { id: Number(id), userId: req.userId },
      data: {
        vendor: { connect: { id: Number(vendorId) } },
      },
    });
    return res.status(200).json(workReq);
  } catch (error) {
    return res.status(500).json({ error: "Internal Server Error" });
  }
};

const recommendVendor = async (req, res, next) => {
  try {
    const { id } = req.params;

    const existingWorkRequirementDetails = await prisma.workReq.findUnique({
      where: { id: Number(id), userId: req.userId },
    });

    if (!existingWorkRequirementDetails) {
      return res.status(404).json({ error: "Work Requirement not found" });
    }
    const vendors = await prisma.vendor.findMany({
      where: {
        status: {
          in: ["Approved", "Registered"],
        },
        userId: req.userId,
      },
    });

    const rankedVendors = vendors
      .map((vendor) => {
        let score = 0;

        if (vendor.category === existingWorkRequirementDetails.category) {
          score += 8;
        }

        if (
          vendor.operatingLocation.includes(
            existingWorkRequirementDetails.location,
          )
        ) {
          score += 6;
        }

        if (
          vendor.experience >= existingWorkRequirementDetails.requiredExperience
        ) {
          score += 4;
        }

        score += Math.round((vendor.rating / 5) * 2);

        return {
          ...vendor,
          score,
        };
      })
      .sort((a, b) => {
        if (b.score !== a.score) return b.score - a.score;
        if (b.experience !== a.experience) return b.experience - a.experience;
        return b.rating - a.rating;
      });
    const llm = new ChatGoogleGenerativeAI({
      model: "gemini-3.1-flash-lite",
      temperature: 0.7,
    });

    const recommendationSummary = await await llm.invoke(`
You are selecting the best vendor for a work requirement.

Work Requirement:
${JSON.stringify(existingWorkRequirementDetails)}

Selected Vendor:
${JSON.stringify(rankedVendors[0])}

Task:
Write a concise explanation (2-4 sentences) describing why this vendor is the best match for the work requirement.

Rules:
- Start the response with the vendor's name.
- Mention how the vendor matches the work requirement (such as category, location, experience, and status) using only the provided data.
- Do not mention ranking scores or internal evaluation logic.
- Do not make assumptions if information is missing.
- Return only plain text.
- Do not use markdown, bold, italics, bullet points, headings, or quotes.
`);
    return res.status(200).json({
      success: true,
      data: rankedVendors,
      recommendation: recommendationSummary.content,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ error: "Internal Server Error" });
  }
};

module.exports = {
  createWorkReq,
  getAllWorkReq,
  getWorkReqDetail,
  updateWorkReqDetails,
  deleteWorkReq,
  assignVendor,
  recommendVendor,
};
