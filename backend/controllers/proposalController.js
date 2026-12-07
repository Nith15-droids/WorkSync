const Proposal = require("../models/Proposal");
const Project = require("../models/Project");

exports.createProposal = async (req, res) => {
  try {
    if (req.user.role !== "freelancer") {
      return res.status(403).json({
        message: "Only freelancers can submit proposals"
      });
    }

    const {
      project,
      coverLetter,
      bidAmount,
      estimatedDays
    } = req.body;

    const targetProject = await Project.findById(project);

    if (!targetProject || targetProject.status !== "open") {
      return res.status(404).json({
        message: "Open project not found"
      });
    }

    const existing = await Proposal.findOne({
      project,
      freelancer: req.user.id
    });

    if (existing) {
      return res.status(409).json({
        message: "You already submitted a proposal"
      });
    }

    const proposal = await Proposal.create({
      project,
      freelancer: req.user.id,
      coverLetter,
      bidAmount,
      estimatedDays
    });

    res.status(201).json(proposal);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getProposals = async (req, res) => {
  try {
    const project = await Project.findById(req.params.projectId);

    if (!project) {
      return res.status(404).json({
        message: "Project not found"
      });
    }

    if (project.client.toString() !== req.user.id) {
      return res.status(403).json({
        message: "Only the project owner can view proposals"
      });
    }

    const proposals = await Proposal.find({
      project: project._id
    }).populate("freelancer", "name email");

    res.json(proposals);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.updateProposal = async (req, res) => {
  try {
    const proposal = await Proposal.findById(req.params.id);

    if (!proposal) {
      return res.status(404).json({
        message: "Proposal not found"
      });
    }

    const project = await Project.findById(proposal.project);

    if (!project || project.client.toString() !== req.user.id) {
      return res.status(403).json({
        message: "Not authorized"
      });
    }

    if (proposal.status !== "pending" || project.status !== "open") {
      return res.status(400).json({
        message: "Proposal can no longer be updated"
      });
    }

    const { status } = req.body;

    if (!["accepted", "rejected"].includes(status)) {
      return res.status(400).json({
        message: "Invalid proposal status"
      });
    }

    if (status === "accepted") {
      project.freelancer = proposal.freelancer;
      project.status = "in-progress";
      await project.save();

      await Proposal.updateMany(
        {
          project: project._id,
          _id: { $ne: proposal._id },
          status: "pending"
        },
        { status: "rejected" }
      );
    }

    proposal.status = status;
    await proposal.save();

    res.json({
      message: `Proposal ${status}`,
      proposal
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};