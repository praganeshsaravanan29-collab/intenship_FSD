import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Api from "../../components/api";

function Teamdetails() {
  const navigate = useNavigate();
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem("token")));
  const [message, setMessage] = useState(() =>
    localStorage.getItem("token") ? "" : "Please login as admin first."
  );

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return;

    let ignore = false;

    const loadTeams = async () => {
      try {
        const response = await Api.get("/api/teams/all", {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (!ignore) {
          setTeams(response.data.teams || []);
        }
      } catch (error) {
        if (!ignore) {
          setMessage(error.response?.data?.message || "Could not load team details.");
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    loadTeams();

    return () => {
      ignore = true;
    };
  }, []);

  const formedTeamsCount = teams.filter((team) => (team.members?.length || 0) >= 2).length;
  const pendingTeamsCount = teams.length - formedTeamsCount;

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Team Details</h1>
          <p className="text-gray-600">
            View all teams, team members, creators, and invitation statuses.
          </p>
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

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-lg bg-white p-4 shadow">
          <p className="text-xs text-gray-500">Total Teams</p>
          <p className="text-2xl font-bold text-gray-800">{teams.length}</p>
        </div>
        <div className="rounded-lg bg-white p-4 shadow">
          <p className="text-xs text-gray-500">Formed Teams (2+ Members)</p>
          <p className="text-2xl font-bold text-green-600">{formedTeamsCount}</p>
        </div>
        <div className="rounded-lg bg-white p-4 shadow">
          <p className="text-xs text-gray-500">Waiting for Acceptance</p>
          <p className="text-2xl font-bold text-yellow-600">{pendingTeamsCount}</p>
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl bg-white p-6 shadow-md">
        {loading ? (
          <p>Loading team details...</p>
        ) : teams.length === 0 ? (
          <p className="text-center text-gray-500">No teams created yet.</p>
        ) : (
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="bg-gray-200">
                <th className="p-3">S.No</th>
                <th className="p-3">Team Name</th>
                <th className="p-3">Created By</th>
                <th className="p-3">Members</th>
                <th className="p-3">Invitations</th>
                <th className="p-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {teams.map((team, index) => {
                const isFormed = (team.members?.length || 0) >= 2;
                return (
                  <tr key={team._id} className="border-b align-top">
                    <td className="p-3">{index + 1}</td>
                    <td className="p-3 font-semibold text-gray-800">{team.name}</td>
                    <td className="p-3 text-sm text-gray-700">
                      {team.createdBy
                        ? `${team.createdBy.name} (${team.createdBy.email})`
                        : "-"}
                    </td>
                    <td className="p-3 text-sm text-gray-700">
                      <ul className="list-inside list-disc space-y-0.5">
                        {team.members?.map((member) => (
                          <li key={member._id}>
                            {member.name} ({member.email})
                          </li>
                        ))}
                      </ul>
                    </td>
                    <td className="p-3 text-xs text-gray-700">
                      {team.invitations && team.invitations.length > 0 ? (
                        <div className="space-y-1">
                          {team.invitations.map((inv) => (
                            <div key={inv._id || inv.email}>
                              {inv.user?.name ? `${inv.user.name} (${inv.email})` : inv.email} —{" "}
                              <span className="font-semibold capitalize">{inv.status}</span>
                            </div>
                          ))}
                        </div>
                      ) : (
                        "-"
                      )}
                    </td>
                    <td className="p-3">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          isFormed
                            ? "bg-green-100 text-green-800"
                            : "bg-yellow-100 text-yellow-800"
                        }`}
                      >
                        {isFormed
                          ? `Formed (${team.members.length})`
                          : "Pending"}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export default Teamdetails;

