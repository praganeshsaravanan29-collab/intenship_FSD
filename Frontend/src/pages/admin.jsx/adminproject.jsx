import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Api from "../../components/api";

const STATUS_OPTIONS = ["All", "Pending", "In Progress", "Completed", "On Hold"];

function getStatusBadgeClass(status) {
  switch (status) {
    case "Completed":
      return "bg-green-100 text-green-800";
    case "In Progress":
      return "bg-blue-100 text-blue-800";
    case "On Hold":
      return "bg-red-100 text-red-800";
    default:
      return "bg-yellow-100 text-yellow-800";
  }
}

function Adminproject() {
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [statusFilter, setStatusFilter] = useState("All");
  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem("token")));
  const [message, setMessage] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      return;
    }

    let ignore = false;

    const loadProjects = async () => {
      try {
        const response = await Api.get("/api/projects", {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (!ignore) {
          setProjects(response.data.projects || []);
        }
      } catch (error) {
        if (!ignore) {
          setMessage(error.response?.data?.message || "Could not load projects.");
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    loadProjects();

    return () => {
      ignore = true;
    };
  }, []);

  const filteredProjects =
    statusFilter === "All"
      ? projects
      : projects.filter((project) => project.status === statusFilter);

  const counts = {
    total: projects.length,
    Pending: projects.filter((p) => p.status === "Pending").length,
    "In Progress": projects.filter((p) => p.status === "In Progress").length,
    Completed: projects.filter((p) => p.status === "Completed").length,
    "On Hold": projects.filter((p) => p.status === "On Hold").length
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Admin Project Status</h1>
          <p className="text-gray-600">View all user and team projects and track their status.</p>
        </div>
        <button
          onClick={() => navigate("/admin/admindashboard")}
          className="rounded-lg bg-gray-700 px-4 py-2 text-white hover:bg-gray-800"
        >
          Back to AdminDashboard
        </button>
      </div>

      {message && (
        <p className="mb-4 rounded bg-red-50 px-4 py-2 text-sm text-red-700">{message}</p>
      )}

      <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-5">
        <div className="rounded-lg bg-white p-4 shadow">
          <p className="text-xs text-gray-500">Total Projects</p>
          <p className="text-2xl font-bold text-gray-800">{counts.total}</p>
        </div>
        <div className="rounded-lg bg-white p-4 shadow">
          <p className="text-xs text-gray-500">Pending</p>
          <p className="text-2xl font-bold text-yellow-600">{counts.Pending}</p>
        </div>
        <div className="rounded-lg bg-white p-4 shadow">
          <p className="text-xs text-gray-500">In Progress</p>
          <p className="text-2xl font-bold text-blue-600">{counts["In Progress"]}</p>
        </div>
        <div className="rounded-lg bg-white p-4 shadow">
          <p className="text-xs text-gray-500">Completed</p>
          <p className="text-2xl font-bold text-green-600">{counts.Completed}</p>
        </div>
        <div className="rounded-lg bg-white p-4 shadow">
          <p className="text-xs text-gray-500">On Hold</p>
          <p className="text-2xl font-bold text-red-600">{counts["On Hold"]}</p>
        </div>
      </div>

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <span className="text-sm font-medium text-gray-700">Filter by status:</span>
        {STATUS_OPTIONS.map((option) => (
          <button
            key={option}
            onClick={() => setStatusFilter(option)}
            className={`rounded-full px-3 py-1 text-sm ${
              statusFilter === option
                ? "bg-blue-600 text-white"
                : "bg-white text-gray-700 shadow hover:bg-gray-50"
            }`}
          >
            {option}
          </button>
        ))}
      </div>

      <div className="overflow-x-auto rounded-xl bg-white p-6 shadow-md">
        {loading ? (
          <p>Loading projects...</p>
        ) : filteredProjects.length === 0 ? (
          <p className="text-center text-gray-500">No projects found.</p>
        ) : (
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="bg-gray-200">
                <th className="p-3">S.No</th>
                <th className="p-3">Project ID</th>
                <th className="p-3">Title</th>
                <th className="p-3">Description</th>
                <th className="p-3">Team</th>
                <th className="p-3">Created By</th>
                <th className="p-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredProjects.map((project, index) => (
                <tr key={project._id} className="border-b">
                  <td className="p-3">{index + 1}</td>
                  <td className="p-3 font-semibold text-gray-800">{project.projectId}</td>
                  <td className="p-3 font-medium text-gray-800">{project.title}</td>
                  <td className="p-3 text-sm text-gray-600">{project.description || "-"}</td>
                  <td className="p-3 text-sm text-gray-700">
                    {project.team ? (
                      <div>
                        <p className="font-medium">{project.team.name}</p>
                        <p className="text-xs text-gray-500">
                          {project.team.members?.map((m) => m.name).join(", ")}
                        </p>
                      </div>
                    ) : (
                      "Personal"
                    )}
                  </td>
                  <td className="p-3 text-sm text-gray-700">
                    {project.createdBy
                      ? `${project.createdBy.name} (${project.createdBy.email})`
                      : "-"}
                  </td>
                  <td className="p-3">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusBadgeClass(
                        project.status
                      )}`}
                    >
                      {project.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export default Adminproject;

