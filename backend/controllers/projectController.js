const Project = require("../models/Project");

exports.createProject = async (req, res) => {
  try {
    if (req.user.role !== "client") {
      return res.status(403).json({
        message: "Only clients can create projects"
      });
    }

    const { title, description, budget, deadline } = req.body;

    if (!title || !description || budget === undefined ||
        !Number.isFinite(Number(budget)) || Number(budget) < 0) {
      return res.status(400).json({
        message: "Provide a title, description and valid budget"
      });
    }

    const project = await Project.create({
      title,
      description,
      budget: Number(budget),
      deadline,
      client: req.user.id
    });

    res.status(201).json(project);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getProjects = async (req, res) => {
  try {
    const filter = req.user.role === "client"
      ? { client: req.user.id }
      : { status: "open" };

    const projects = await Project.find(filter)
      .populate("client", "name email")
      .populate("freelancer", "name email")
      .sort({ createdAt: -1 });

    res.json(projects);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getProjectById = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate("client", "name email")
      .populate("freelancer", "name email");

    if (!project) {
      return res.status(404).json({
        message: "Project not found"
      });
    }

    const isClient =
      project.client._id.toString() === req.user.id;

    const isFreelancer =
      project.freelancer &&
      project.freelancer._id.toString() === req.user.id;

    if (!isClient && !isFreelancer &&
        !(req.user.role === "freelancer" && project.status === "open")) {
      return res.status(403).json({
        message: "Access denied"
      });
    }

    res.json(project);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.updateProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({
        message: "Project not found"
      });
    }

    if (project.client.toString() !== req.user.id) {
      return res.status(403).json({
        message: "Not authorized"
      });
    }

    const allowed = ["title", "description", "budget", "deadline"];

    allowed.forEach((field) => {
      if (req.body[field] !== undefined) {
        project[field] = req.body[field];
      }
    });

    await project.save();

    res.json(project);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.deleteProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({
        message: "Project not found"
      });
    }

    if (project.client.toString() !== req.user.id) {
      return res.status(403).json({
        message: "Not authorized"
      });
    }

    if (project.status !== "open") {
      return res.status(400).json({
        message: "Only open projects can be deleted"
      });
    }

    await project.deleteOne();

    res.json({ message: "Project deleted successfully" });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};