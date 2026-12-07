const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
  createProposal,
  getProposals,
  updateProposal
} = require("../controllers/proposalController");

router.use(protect);

router.post("/", createProposal);
router.get("/:projectId", getProposals);
router.put("/:id", updateProposal);

module.exports = router;