const Task = require("../models/Task");
const Project = require("../models/Project");

// CREATE TASK
exports.createTask = async (req, res) => {
  try {
    const { project, title, description, assignedTo, dueDate } = req.body;

    if (!project || !title) {
      return res.status(400).json({
        message: "Project and task title are required"
      });
    }

    const projectData = await Project.findById(project);

    if (!projectData) {
      return res.status(404).json({
        message: "Project not found"
      });
    }

    // Only project owner can create tasks
    if (projectData.client.toString() !== req.user.id) {
      return res.status(403).json({
        message: "Only the project client can create tasks"
      });
    }

    if (projectData.status !== "in-progress") {
      return res.status(400).json({
        message: "Tasks can only be created for active projects"
      });
    }

    // Assignment must be to the project's selected freelancer
    if (
      assignedTo &&
      (!projectData.freelancer ||
        projectData.freelancer.toString() !== assignedTo)
    ) {
      return res.status(400).json({
        message: "Invalid freelancer assignment"
      });
    }

    const task = await Task.create({
      project,
      title,
      description,
      assignedTo: assignedTo || projectData.freelancer,
      dueDate
    });

    res.status(201).json({
      message: "Task created successfully",
      task
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};


// GET TASKS BY PROJECT
exports.getTasks = async (req, res) => {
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

    const tasks = await Task.find({
      project: project._id
    }).populate("assignedTo", "name email");

    res.status(200).json(tasks);

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};


// UPDATE TASK
exports.updateTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({
        message: "Task not found"
      });
    }

    const project = await Project.findById(task.project);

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

    const allowedFields = [
      "title",
      "description",
      "status",
      "dueDate"
    ];

    // Only client can reassign a task
    if (req.body.assignedTo !== undefined && !isClient) {
      return res.status(403).json({
        message: "Only the client can reassign tasks"
      });
    }

    if (req.body.assignedTo !== undefined) {
      if (
        project.freelancer &&
        req.body.assignedTo !== project.freelancer.toString()
      ) {
        return res.status(400).json({
          message: "Invalid freelancer assignment"
        });
      }

      task.assignedTo = req.body.assignedTo;
    }

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        task[field] = req.body[field];
      }
    });

    await task.save();

    res.status(200).json({
      message: "Task updated successfully",
      task
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};


// DELETE TASK
exports.deleteTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({
        message: "Task not found"
      });
    }

    const project = await Project.findById(task.project);

    if (!project || project.client.toString() !== req.user.id) {
      return res.status(403).json({
        message: "Only the project client can delete tasks"
      });
    }

    await task.deleteOne();

    res.status(200).json({
      message: "Task deleted successfully"
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};