const ChangeRequest = require("../models/ChangeRequest");
const Project = require("../models/Project");

// SUBMIT CHANGE REQUEST
exports.createChangeRequest = async (req, res) => {
  try {
    const { project, title, description } = req.body;

    if (!project || !title || !description) {
      return res.status(400).json({
        message: "Project, title and description are required"
      });
    }

    const projectData = await Project.findById(project);

    if (!projectData) {
      return res.status(404).json({
        message: "Project not found"
      });
    }

    const isClient =
      projectData.client.toString() === req.user.id;

    const isFreelancer =
      projectData.freelancer &&
      projectData.freelancer.toString() === req.user.id;

    if (!isClient && !isFreelancer) {
      return res.status(403).json({
        message: "Only project participants can submit requests"
      });
    }

    if (projectData.status !== "in-progress") {
      return res.status(400).json({
        message: "Change requests require an active project"
      });
    }

    const changeRequest = await ChangeRequest.create({
      project,
      requestedBy: req.user.id,
      title,
      description
    });

    res.status(201).json({
      message: "Change request submitted successfully",
      changeRequest
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};


// GET CHANGE REQUESTS
exports.getChangeRequests = async (req, res) => {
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

    const requests = await ChangeRequest.find({
      project: project._id
    })
      .populate("requestedBy", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json(requests);

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};


// APPROVE OR REJECT CHANGE REQUEST
exports.updateChangeRequest = async (req, res) => {
  try {
    const changeRequest = await ChangeRequest.findById(
      req.params.id
    );

    if (!changeRequest) {
      return res.status(404).json({
        message: "Change request not found"
      });
    }

    const project = await Project.findById(
      changeRequest.project
    );

    if (!project || project.client.toString() !== req.user.id) {
      return res.status(403).json({
        message: "Only the project client can review requests"
      });
    }

    if (changeRequest.status !== "pending") {
      return res.status(400).json({
        message: "This request has already been reviewed"
      });
    }

    const { status } = req.body;

    if (!["approved", "rejected"].includes(status)) {
      return res.status(400).json({
        message: "Status must be approved or rejected"
      });
    }

    changeRequest.status = status;

    await changeRequest.save();

    res.status(200).json({
      message: `Change request ${status}`,
      changeRequest
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};