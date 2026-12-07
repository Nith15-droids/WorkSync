import StatCard from "../components/StatCard";
import ProjectCard from "../components/ProjectCard";
import ProgressBar from "../components/ProgressBar";

function Dashboard() {
  const user = JSON.parse(localStorage.getItem("user"));

  const projects = [
    {
      id: 1,
      title: "Website Development",
      description: "Build a business website",
      status: "In Progress"
    },
    {
      id: 2,
      title: "Mobile Application",
      description: "Develop a mobile application",
      status: "Pending"
    }
  ];

  return (
    <div className="dashboard">
      <h1>WorkSync Dashboard</h1>

      <h3>
        Welcome, {user?.name || "User"}
      </h3>

      <div className="stats-container">
        <StatCard title="Total Projects" value="2" />
        <StatCard title="Active Projects" value="1" />
        <StatCard title="Completed Projects" value="0" />
        <StatCard title="Pending Proposals" value="0" />
      </div>

      <h2>Project Progress</h2>

      <ProgressBar progress={50} />

      <h2>Recent Projects</h2>

      {projects.map((project) => (
        <ProjectCard
          key={project.id}
          project={project}
        />
      ))}
    </div>
  );
}

export default Dashboard;