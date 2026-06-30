const express = require("express");
const workReqController = require("../controller/workreq.controller");
const router = express.Router();

router
  .route("/")
  .get(workReqController.getAllWorkReq)
  .post(workReqController.createWorkReq);

router
  .route("/:id")
  .get(workReqController.getWorkReqDetail)
  .put(workReqController.updateWorkReqDetails)
  .delete(workReqController.deleteWorkReq);

router.route("/:id/assign-vendor").post(workReqController.assignVendor);
router.route("/:id/recommend-vendor").get(workReqController.recommendVendor);

module.exports = router;
