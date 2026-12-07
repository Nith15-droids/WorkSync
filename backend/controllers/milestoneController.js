const Milestone = require("../models/Milestone");
const Project = require("../models/Project");

// CREATE MILESTONE
exports.createMilestone = async (req, res) => {
  try {
    const { project, title, description, dueDate } = req.body;

    if (!project || !title) {
      return res.status(400).json({
        message: "Project and milestone title are required"
      });
    }

    const projectData = await Project.findById(project);

    if (!projectData) {
      return res.status(404).json({
        message: "Project not found"
      });
    }

    if (projectData.client.toString() !== req.user.id) {
      return res.status(403).json({
        message: "Only the client can create milestones"
      });
    }

    if (projectData.status !== "in-progress") {
      return res.status(400).json({
        message: "Milestones require an active project"
      });
    }

    const milestone = await Milestone.create({
      project,
      title,
      description,
      dueDate
    });

    res.status(201).json({
      message: "Milestone created successfully",
      milestone
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};


// GET MILESTONES
exports.getMilestones = async (req, res) => {
  try {
    const project = await Project.findById(req.params.projectId);

    if (!project) {
      return res.status(404).json({
        message: "Project not found"
      });
    }

    const isClient =
      project.client.toString() === req.user.id;

    const isFreelancer =
      project.freelancer &&
      project.freelancer.toString() === req.user.id;

    if (!isClient && !isFreelancer) {
      return res.status(403).json({
        message: "Access denied"
      });
    }

    const milestones = await Milestone.find({
      project: project._id
    }).sort({ dueDate: 1 });

    res.status(200).json(milestones);

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};


// UPDATE MILESTONE
exports.updateMilestone = async (req, res) => {
  try {
    const milestone = await Milestone.findById(req.params.id);

    if (!milestone) {
      return res.status(404).json({
        message: "Milestone not found"
      });
    }

    const project = await Project.findById(milestone.project);

    if (!project) {
      return res.status(404).json({
        message: "Project not found"
      });
    }

    const isClient =
      project.client.toString() === req.user.id;

    const isFreelancer =
      project.freelancer &&
      project.freelancer.toString() === req.user.id;

    if (!isClient && !isFreelancer) {
      return res.status(403).json({
        message: "Access denied"
      });
    }

    // Only client can change milestone details
    if (!isClient) {
      if (
        Object.keys(req.body).some(
          (key) => key !== "status"
        )
      ) {
        return res.status(403).json({
          message: "Freelancers can only update milestone status"
        });
      }
    }

    const allowedFields = [
      "title",
      "description",
      "dueDate",
      "status"
    ];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        milestone[field] = req.body[field];
      }
    });

    await milestone.save();

    res.status(200).json({
      message: "Milestone updated successfully",
      milestone
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};