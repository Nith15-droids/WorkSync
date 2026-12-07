const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const projectRoutes = require("./routes/projectRoutes");
const proposalRoutes = require("./routes/proposalRoutes");
const taskRoutes = require("./routes/taskRoutes");
const milestoneRoutes = require("./routes/milestoneRoutes");
const changeRequestRoutes = require("./routes/changeRequestRoutes");

dotenv.config();

const connectDB = require("./config/db");

const app = express();


app.use(cors({
  origin: [
    "http://localhost:5173",
    "http://localhost:5174",
    "http://localhost:5175"
  ],
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
  allowedHeaders: ["Content-Type", "Authorization"]
}));


app.use(express.json());
const authRoutes = require("./routes/authRoutes");
app.use("/api/tasks", taskRoutes);

app.use("/api/milestones", milestoneRoutes);

app.use("/api/changes", changeRequestRoutes);

app.use("/api/auth", authRoutes);

app.use("/api/projects", projectRoutes);
app.use("/api/proposals", proposalRoutes);

// Test route
app.get("/", (req, res) => {
  res.status(200).json({
    message: "Welcome to WorkSync API"
  });
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();

  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
};

startServer();