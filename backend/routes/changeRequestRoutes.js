const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
  createChangeRequest,
  getChangeRequests,
  updateChangeRequest
} = require("../controllers/changeRequestController");

router.use(protect);

router.post("/", createChangeRequest);

router.get("/:projectId", getChangeRequests);

router.put("/:id/approve", updateChangeRequest);

module.exports = router;