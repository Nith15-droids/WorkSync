const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
  createMilestone,
  getMilestones,
  updateMilestone
} = require("../controllers/milestoneController");

router.use(protect);

router.post("/", createMilestone);

router.get("/:projectId", getMilestones);

router.put("/:id", updateMilestone);

module.exports = router;