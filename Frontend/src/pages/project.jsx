import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Api from "../components/api";

const PROJECT_STATUSES = ["Pending", "In Progress", "Completed", "On Hold"];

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

function Projects() {
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [teams, setTeams] = useState([]);
  const [projectId, setProjectId] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState("Pending");
  const [teamId, setTeamId] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem("token")));
  const [message, setMessage] = useState(() =>
    localStorage.getItem("token") ? "" : "Please login first to manage projects."
  );

  const fetchData = async () => {
    const token = localStorage.getItem("token");
    if (!token) return;

    try {
      setLoading(true);
      const config = { headers: { Authorization: `Bearer ${token}` } };
      const [projectsRes, teamsRes] = await Promise.all([
        Api.get("/api/projects", config),
        Api.get("/api/teams", config)
      ]);
      setProjects(projectsRes.data.projects || []);
      setTeams(teamsRes.data.teams || []);
    } catch (error) {
      setMessage(error.response?.data?.message || "Could not load projects.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return;

    let ignore = false;

    const loadInitial = async () => {
      try {
        const config = { headers: { Authorization: `Bearer ${token}` } };
        const [projectsRes, teamsRes] = await Promise.all([
          Api.get("/api/projects", config),
          Api.get("/api/teams", config)
        ]);
        if (!ignore) {
          setProjects(projectsRes.data.projects || []);
          setTeams(teamsRes.data.teams || []);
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

    loadInitial();

    return () => {
      ignore = true;
    };
  }, []);

  const resetForm = () => {
    setProjectId("");
    setTitle("");
    setDescription("");
    setStatus("Pending");
    setTeamId("");
    setEditingId(null);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const token = localStorage.getItem("token");
    if (!token) return;

    if (!projectId.trim()) {
      setMessage("Please enter a Project ID.");
      return;
    }

    if (!title.trim()) {
      setMessage("Please enter a Project title.");
      return;
    }

    try {
      const config = { headers: { Authorization: `Bearer ${token}` } };
      const payload = {
        projectId: projectId.trim(),
        title: title.trim(),
        description: description.trim(),
        status,
        teamId: teamId || null
      };

      if (editingId) {
        await Api.put(`/api/projects/${editingId}`, payload, config);
        setMessage("Project updated successfully.");
      } else {
        await Api.post("/api/projects", payload, config);
        setMessage("Project created successfully.");
      }

      resetForm();
      fetchData();
    } catch (error) {
      setMessage(error.response?.data?.message || "Could not save project.");
    }
  };

  const handleEdit = (project) => {
    setEditingId(project._id);
    setProjectId(project.projectId);
    setTitle(project.title);
    setDescription(project.description || "");
    setStatus(project.status || "Pending");
    setTeamId(project.team?._id || "");
    setMessage("");
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this project?")) return;

    try {
      const token = localStorage.getItem("token");
      await Api.delete(`/api/projects/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMessage("Project deleted.");
      if (editingId === id) resetForm();
      fetchData();
    } catch (error) {
      setMessage(error.response?.data?.message || "Could not delete project.");
    }
  };

  const handleQuickStatusChange = async (project, nextStatus) => {
    try {
      const token = localStorage.getItem("token");
      await Api.put(
        `/api/projects/${project._id}`,
        { status: nextStatus },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setMessage("Project status updated.");
      fetchData();
    } catch (error) {
      setMessage(error.response?.data?.message || "Could not update status.");
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 px-4 py-8">
      <div className="mx-auto max-w-4xl">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">Projects</h1>
            <p className="text-gray-600">
              Create and manage projects with your own Project ID.
            </p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => navigate("/Dashboard")}
              className="rounded bg-gray-600 px-4 py-2 text-white hover:bg-gray-700"
            >
              Dashboard
            </button>
            <button
              onClick={() => navigate("/team")}
              className="rounded bg-indigo-600 px-4 py-2 text-white hover:bg-indigo-700"
            >
              Teams
            </button>
          </div>
        </div>

        {message && (
          <p className="mb-4 rounded bg-blue-50 px-4 py-2 text-sm text-blue-700">
            {message}
          </p>
        )}

        <form onSubmit={handleSubmit} className="mb-8 rounded-lg bg-white p-5 shadow">
          <h2 className="mb-4 text-xl font-semibold text-gray-800">
            {editingId ? "Edit Project" : "Create New Project"}
          </h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block font-medium">Project ID</label>
              <input
                className="w-full rounded border border-gray-300 p-3 outline-none focus:border-blue-500"
                value={projectId}
                onChange={(e) => setProjectId(e.target.value)}
                placeholder="Example: PRJ-101"
              />
            </div>

            <div>
              <label className="mb-1 block font-medium">Status</label>
              <select
                className="w-full rounded border border-gray-300 bg-white p-3 outline-none focus:border-blue-500"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
              >
                {PROJECT_STATUSES.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <label className="mb-1 mt-4 block font-medium">Project Title</label>
          <input
            className="mb-4 w-full rounded border border-gray-300 p-3 outline-none focus:border-blue-500"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Example: E-Commerce Portal"
          />

          <label className="mb-1 block font-medium">Team (optional)</label>
          <select
            className="mb-4 w-full rounded border border-gray-300 bg-white p-3 outline-none focus:border-blue-500"
            value={teamId}
            onChange={(e) => setTeamId(e.target.value)}
          >
            <option value="">-- Personal Project (No Team) --</option>
            {teams.map((team) => (
              <option key={team._id} value={team._id}>
                {team.name} ({team.members?.length || 0} member(s))
              </option>
            ))}
          </select>

          <label className="mb-1 block font-medium">Description</label>
          <textarea
            className="mb-4 w-full rounded border border-gray-300 p-3 outline-none focus:border-blue-500"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Write project details"
            rows="3"
          />

          <button
            type="submit"
            className="rounded bg-blue-600 px-5 py-2 text-white hover:bg-blue-700"
          >
            {editingId ? "Update Project" : "Create Project"}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="ml-2 rounded bg-gray-500 px-5 py-2 text-white hover:bg-gray-600"
            >
              Cancel
            </button>
          )}
        </form>

        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-gray-800">Project List</h2>
          <span className="text-sm text-gray-600">{projects.length} project(s)</span>
        </div>

        {loading ? (
          <p>Loading projects...</p>
        ) : projects.length === 0 ? (
          <div className="rounded-lg bg-white p-6 text-center text-gray-500 shadow">
            No projects yet. Create your first project above.
          </div>
        ) : (
          <div className="space-y-3">
            {projects.map((project) => (
              <div
                key={project._id}
                className="flex flex-col justify-between gap-4 rounded-lg bg-white p-5 shadow sm:flex-row sm:items-center"
              >
                <div>
                  <div className="mb-1 flex flex-wrap items-center gap-2">
                    <span className="rounded bg-gray-200 px-2.5 py-0.5 text-xs font-bold text-gray-800">
                      ID: {project.projectId}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${getStatusBadgeClass(
                        project.status
                      )}`}
                    >
                      {project.status}
                    </span>
                  </div>
                  <h3 className="text-lg font-semibold text-gray-800">{project.title}</h3>
                  {project.description && (
                    <p className="text-sm text-gray-600">{project.description}</p>
                  )}
                  {project.team && (
                    <p className="mt-1 text-xs text-gray-500">
                      Team: {project.team.name} (
                      {project.team.members?.map((m) => m.name).join(", ")})
                    </p>
                  )}
                  {project.createdBy && (
                    <p className="mt-0.5 text-xs text-gray-500">
                      Created by: {project.createdBy.name} ({project.createdBy.email})
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <select
                    className="rounded border border-gray-300 bg-white px-2 py-1 text-sm"
                    value={project.status}
                    onChange={(e) => handleQuickStatusChange(project, e.target.value)}
                  >
                    {PROJECT_STATUSES.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                  <button
                    onClick={() => handleEdit(project)}
                    className="rounded bg-yellow-500 px-3 py-1 text-sm text-white hover:bg-yellow-600"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(project._id)}
                    className="rounded bg-red-600 px-3 py-1 text-sm text-white hover:bg-red-700"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Projects;
