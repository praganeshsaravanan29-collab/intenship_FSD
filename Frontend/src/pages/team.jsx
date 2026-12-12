import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Api from "../components/api";

function Team() {
  const navigate = useNavigate();
  const [teams, setTeams] = useState([]);
  const [pendingInvites, setPendingInvites] = useState([]);
  const [teamName, setTeamName] = useState("");
  const [inviteEmails, setInviteEmails] = useState("");
  const [extraEmailByTeam, setExtraEmailByTeam] = useState({});
  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem("token")));
  const [message, setMessage] = useState(() =>
    localStorage.getItem("token") ? "" : "Please login first to manage teams."
  );

  const fetchTeams = async () => {
    const token = localStorage.getItem("token");
    if (!token) return;

    try {
      setLoading(true);
      const response = await Api.get("/api/teams", {
        headers: { Authorization: `Bearer ${token}` }
      });
      setTeams(response.data.teams || []);
      setPendingInvites(response.data.pendingInvites || []);
    } catch (error) {
      setMessage(error.response?.data?.message || "Could not load teams.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return;

    let ignore = false;

    const loadTeams = async () => {
      try {
        const response = await Api.get("/api/teams", {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (!ignore) {
          setTeams(response.data.teams || []);
          setPendingInvites(response.data.pendingInvites || []);
        }
      } catch (error) {
        if (!ignore) {
          setMessage(error.response?.data?.message || "Could not load teams.");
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

  const handleCreateTeam = async (event) => {
    event.preventDefault();
    const token = localStorage.getItem("token");
    if (!token) return;

    if (!teamName.trim()) {
      setMessage("Please enter a team name.");
      return;
    }

    if (!inviteEmails.trim()) {
      setMessage("Please enter at least one member email to send a team request.");
      return;
    }

    try {
      const response = await Api.post(
        "/api/teams",
        { name: teamName, emails: inviteEmails },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setMessage(response.data.message || "Team request sent!");
      setTeamName("");
      setInviteEmails("");
      fetchTeams();
    } catch (error) {
      setMessage(error.response?.data?.message || "Could not create team.");
    }
  };

  const handleRespond = async (teamId, action) => {
    const token = localStorage.getItem("token");
    if (!token) return;

    try {
      const response = await Api.patch(
        `/api/teams/${teamId}/respond`,
        { action },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setMessage(response.data.message);
      fetchTeams();
    } catch (error) {
      setMessage(error.response?.data?.message || "Could not respond to request.");
    }
  };

  const handleInviteMember = async (teamId) => {
    const token = localStorage.getItem("token");
    if (!token) return;

    const email = (extraEmailByTeam[teamId] || "").trim();
    if (!email) {
      setMessage("Please enter an email address to invite.");
      return;
    }

    try {
      const response = await Api.post(
        `/api/teams/${teamId}/invite`,
        { email },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setMessage(response.data.message || "Invitation sent.");
      setExtraEmailByTeam((prev) => ({ ...prev, [teamId]: "" }));
      fetchTeams();
    } catch (error) {
      setMessage(error.response?.data?.message || "Could not send invitation.");
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 px-4 py-8">
      <div className="mx-auto max-w-4xl">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">Team Formation</h1>
            <p className="text-gray-600">
              Send a team request by email. When accepted, you form a team together.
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
              onClick={() => navigate("/projects")}
              className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
            >
              Projects
            </button>
          </div>
        </div>

        {message && (
          <p className="mb-4 rounded bg-blue-50 px-4 py-2 text-sm text-blue-700">
            {message}
          </p>
        )}

        <form onSubmit={handleCreateTeam} className="mb-8 rounded-lg bg-white p-5 shadow">
          <h2 className="mb-4 text-xl font-semibold text-gray-800">
            Create Team &amp; Send Request Email
          </h2>

          <label className="mb-1 block font-medium">Team Name</label>
          <input
            className="mb-4 w-full rounded border border-gray-300 p-3 outline-none focus:border-blue-500"
            value={teamName}
            onChange={(e) => setTeamName(e.target.value)}
            placeholder="Example: Alpha Builders"
          />

          <label className="mb-1 block font-medium">
            Member Email(s) <span className="text-xs text-gray-500">(separate multiple emails with commas)</span>
          </label>
          <input
            className="mb-4 w-full rounded border border-gray-300 p-3 outline-none focus:border-blue-500"
            value={inviteEmails}
            onChange={(e) => setInviteEmails(e.target.value)}
            placeholder="example@gmail.com, teammate@gmail.com"
          />

          <button
            type="submit"
            className="rounded bg-blue-600 px-5 py-2 text-white hover:bg-blue-700"
          >
            Send Team Request
          </button>
        </form>

        <div className="mb-8">
          <h2 className="mb-3 text-xl font-semibold text-gray-800">
            Incoming Team Requests ({pendingInvites.length})
          </h2>
          {pendingInvites.length === 0 ? (
            <div className="rounded-lg bg-white p-4 text-sm text-gray-500 shadow">
              No pending team requests.
            </div>
          ) : (
            <div className="space-y-3">
              {pendingInvites.map((invite) => (
                <div
                  key={invite.teamId}
                  className="flex flex-col justify-between gap-3 rounded-lg bg-white p-4 shadow sm:flex-row sm:items-center"
                >
                  <div>
                    <h3 className="font-semibold text-gray-800">{invite.teamName}</h3>
                    <p className="text-sm text-gray-600">
                      Request from: {invite.invitedBy?.name} ({invite.invitedBy?.email})
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleRespond(invite.teamId, "accept")}
                      className="rounded bg-green-600 px-4 py-1.5 text-sm text-white hover:bg-green-700"
                    >
                      Accept
                    </button>
                    <button
                      onClick={() => handleRespond(invite.teamId, "reject")}
                      className="rounded bg-red-600 px-4 py-1.5 text-sm text-white hover:bg-red-700"
                    >
                      Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div>
          <h2 className="mb-3 text-xl font-semibold text-gray-800">
            My Teams ({teams.length})
          </h2>
          {loading ? (
            <p>Loading teams...</p>
          ) : teams.length === 0 ? (
            <div className="rounded-lg bg-white p-6 text-center text-gray-500 shadow">
              No teams yet. Create a team and send a request above!
            </div>
          ) : (
            <div className="space-y-4">
              {teams.map((team) => {
                const isFormed = (team.members?.length || 0) >= 2;
                return (
                  <div key={team._id} className="rounded-lg bg-white p-5 shadow">
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-lg font-bold text-gray-800">{team.name}</h3>
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          isFormed
                            ? "bg-green-100 text-green-800"
                            : "bg-yellow-100 text-yellow-800"
                        }`}
                      >
                        {isFormed
                          ? `Team Formed (${team.members.length} members)`
                          : "Waiting for member acceptance"}
                      </span>
                    </div>

                    <div className="mb-3">
                      <p className="text-sm font-semibold text-gray-700">Members:</p>
                      <ul className="mt-1 list-inside list-disc text-sm text-gray-600">
                        {team.members?.map((member) => (
                          <li key={member._id}>
                            {member.name} ({member.email})
                          </li>
                        ))}
                      </ul>
                    </div>

                    {team.invitations && team.invitations.length > 0 && (
                      <div className="mb-4">
                        <p className="text-sm font-semibold text-gray-700">Sent Requests:</p>
                        <div className="mt-1 flex flex-wrap gap-2">
                          {team.invitations.map((inv) => (
                            <span
                              key={inv._id || inv.email}
                              className="rounded border bg-gray-50 px-2.5 py-1 text-xs text-gray-700"
                            >
                              {inv.user?.name ? `${inv.user.name} (${inv.email})` : inv.email} —{" "}
                              <strong>{inv.status}</strong>
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="flex flex-col gap-2 sm:flex-row">
                      <input
                        type="email"
                        className="flex-1 rounded border border-gray-300 p-2 text-sm outline-none focus:border-blue-500"
                        placeholder="Invite another user by email"
                        value={extraEmailByTeam[team._id] || ""}
                        onChange={(e) =>
                          setExtraEmailByTeam((prev) => ({
                            ...prev,
                            [team._id]: e.target.value
                          }))
                        }
                      />
                      <button
                        type="button"
                        onClick={() => handleInviteMember(team._id)}
                        className="rounded bg-indigo-600 px-4 py-2 text-sm text-white hover:bg-indigo-700"
                      >
                        Send Request
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Team;
