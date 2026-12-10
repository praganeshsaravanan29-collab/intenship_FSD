import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { jwtDecode } from "jwt-decode";
import Api from "../components/api";

function getUserRoleFromToken() {
  const token = localStorage.getItem("token");
  if (!token) return null;
  try {
    const decoded = jwtDecode(token);
    return decoded?.role || null;
  } catch {
    return null;
  }
}

function Tasks() {
  const location = useLocation();
  const [tasks, setTasks] = useState([]);
  const [users, setUsers] = useState([]);
  const [assignedUserId, setAssignedUserId] = useState(
    () => location.state?.selectedUserId || ""
  );
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem("token")));
  const [message, setMessage] = useState(() =>
    localStorage.getItem("token") ? "" : "Please login first to view tasks."
  );

  const role = getUserRoleFromToken();
  const isAdmin = role === "admin";

  const fetchTasks = async () => {
    const token = localStorage.getItem("token");
    if (!token) return;

    try {
      setLoading(true);
      const response = await Api.get("/api/tasks", {
        headers: { Authorization: `Bearer ${token}` }
      });
      setTasks(response.data.tasks || []);
    } catch (error) {
      setMessage(error.response?.data?.message || "Could not load tasks.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return;

    let ignore = false;

    const loadInitialData = async () => {
      try {
        const config = { headers: { Authorization: `Bearer ${token}` } };
        const requests = [Api.get("/api/tasks", config)];
        if (isAdmin) {
          requests.push(Api.get("/api/user/getUsers", config));
        }

        const [tasksResponse, usersResponse] = await Promise.all(requests);
        if (ignore) return;

        setTasks(tasksResponse.data.tasks || []);
        if (usersResponse?.data?.success) {
          setUsers(usersResponse.data.data || []);
        }
      } catch (error) {
        if (!ignore) {
          setMessage(error.response?.data?.message || "Could not load tasks.");
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    loadInitialData();

    return () => {
      ignore = true;
    };
  }, [isAdmin]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!isAdmin) return;

    if (!assignedUserId) {
      setMessage("Please select a user to allocate the task.");
      return;
    }

    if (!title.trim()) {
      setMessage("Please enter a task title.");
      return;
    }

    try {
      const token = localStorage.getItem("token");
      const config = { headers: { Authorization: `Bearer ${token}` } };
      const taskData = {
        title,
        description,
        userId: assignedUserId
      };

      if (editingId) {
        await Api.put(`/api/tasks/${editingId}`, taskData, config);
        setMessage("Task updated successfully.");
      } else {
        await Api.post("/api/tasks", taskData, config);
        setMessage("Task allocated successfully.");
      }

      setTitle("");
      setDescription("");
      setAssignedUserId("");
      setEditingId(null);
      fetchTasks();
    } catch (error) {
      setMessage(error.response?.data?.message || "Something went wrong.");
    }
  };

  const editTask = (task) => {
    setTitle(task.title);
    setDescription(task.description || "");
    setAssignedUserId(task.user?._id || task.user || "");
    setEditingId(task._id);
    setMessage("");
  };

  const deleteTask = async (id) => {
    const confirmDelete = window.confirm("Are you sure you want to delete this task?");
    if (!confirmDelete) return;

    try {
      const token = localStorage.getItem("token");
      await Api.delete(`/api/tasks/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMessage("Task deleted.");
      fetchTasks();
    } catch (error) {
      setMessage(error.response?.data?.message || "Could not delete task.");
    }
  };

  const toggleTask = async (task) => {
    try {
      const token = localStorage.getItem("token");
      await Api.put(
        `/api/tasks/${task._id}`,
        { completed: !task.completed },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      fetchTasks();
    } catch (error) {
      setMessage(error.response?.data?.message || "Could not update task.");
    }
  };

  const cancelEdit = () => {
    setTitle("");
    setDescription("");
    setAssignedUserId("");
    setEditingId(null);
  };

  return (
    <div className="min-h-screen bg-gray-100 px-4 py-8">
      <div className="mx-auto max-w-3xl">
        <h1 className="mb-2 text-3xl font-bold text-gray-800">
          {isAdmin ? "Task Allocation" : "My Allocated Tasks"}
        </h1>
        <p className="mb-6 text-gray-600">
          {isAdmin
            ? "Allocate tasks to users and manage assigned tasks."
            : "View tasks allocated to you by the admin."}
        </p>

        {isAdmin && (
          <form onSubmit={handleSubmit} className="mb-8 rounded-lg bg-white p-5 shadow">
            <h2 className="mb-4 text-xl font-semibold">
              {editingId ? "Edit Allocated Task" : "Allocate a New Task"}
            </h2>

            <label className="mb-1 block font-medium">Allocate to user</label>
            <select
              className="mb-4 w-full rounded border border-gray-300 bg-white p-3 outline-none focus:border-blue-500"
              value={assignedUserId}
              onChange={(event) => setAssignedUserId(event.target.value)}
            >
              <option value="">-- Select a user --</option>
              {users.map((user) => (
                <option key={user._id} value={user._id}>
                  {user.name} ({user.email})
                </option>
              ))}
            </select>

            <label className="mb-1 block font-medium">Task title</label>
            <input
              className="mb-4 w-full rounded border border-gray-300 p-3 outline-none focus:border-blue-500"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Example: Create login page"
            />

            <label className="mb-1 block font-medium">Description</label>
            <textarea
              className="mb-4 w-full rounded border border-gray-300 p-3 outline-none focus:border-blue-500"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Write a short description"
              rows="3"
            />

            <button className="rounded bg-blue-600 px-5 py-2 text-white hover:bg-blue-700" type="submit">
              {editingId ? "Update Task" : "Allocate Task"}
            </button>
            {editingId && (
              <button className="ml-2 rounded bg-gray-500 px-5 py-2 text-white" type="button" onClick={cancelEdit}>
                Cancel
              </button>
            )}
          </form>
        )}

        {message && (
          <p className="mb-4 rounded bg-blue-50 px-4 py-2 text-sm text-blue-700">
            {message}
          </p>
        )}

        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-gray-800">Task List</h2>
          <span className="text-sm text-gray-600">{tasks.length} task(s)</span>
        </div>

        {loading ? (
          <p>Loading tasks...</p>
        ) : tasks.length === 0 ? (
          <div className="rounded-lg bg-white p-6 text-center text-gray-500 shadow">
            {isAdmin ? "No tasks allocated yet." : "No tasks allocated to you yet."}
          </div>
        ) : (
          <div className="space-y-3">
            {tasks.map((task) => (
              <div key={task._id} className="flex flex-col gap-3 rounded-lg bg-white p-4 shadow sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-3">
                  <input
                    type="checkbox"
                    className="mt-1 h-5 w-5"
                    checked={task.completed}
                    onChange={() => toggleTask(task)}
                  />
                  <div>
                    <h3 className={`font-semibold ${task.completed ? "text-gray-400 line-through" : "text-gray-800"}`}>
                      {task.title}
                    </h3>
                    <p className="text-sm text-gray-600">{task.description}</p>
                    {isAdmin && task.user && (
                      <p className="mt-1 text-xs text-gray-500">
                        Assigned to: {task.user.name || task.user} {task.user.email ? `(${task.user.email})` : ""}
                      </p>
                    )}
                    {!isAdmin && task.assignedBy && (
                      <p className="mt-1 text-xs text-gray-500">
                        Allocated by: {task.assignedBy.name || "Admin"}
                      </p>
                    )}
                    <p className="mt-1 text-xs text-gray-500">
                      Status: {task.completed ? "Completed" : "Pending"}
                    </p>
                  </div>
                </div>
                {isAdmin && (
                  <div className="flex gap-2">
                    <button onClick={() => editTask(task)} className="rounded bg-yellow-500 px-3 py-1 text-white">
                      Edit
                    </button>
                    <button onClick={() => deleteTask(task._id)} className="rounded bg-red-600 px-3 py-1 text-white">
                      Delete
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Tasks;
