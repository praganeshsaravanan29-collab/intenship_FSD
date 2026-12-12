import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Api from "../../components/api";

function Admindashboard() {
    const [userdata, setUserdata] = useState([]);
    const navigate = useNavigate();

    useEffect(() => {
        const getdata = async () => {
            try {
                const token = localStorage.getItem("token");
                const response = await Api.get("/api/user/getUsers", {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });
                console.log(response.data);
                if (response.data.success === true) {
                    setUserdata(response.data.data);
                    console.log(response.data.message);
                } else {
                    console.log(response.data.message);
                }
            } catch (error) {
                console.log(error.response?.data?.message || error.message);
            }
        };
        getdata();
    }, []);

    return (
        <div className="min-h-screen bg-gray-100 p-8">
            <div className="mb-6 flex items-center justify-between">
                <h1 className="text-3xl font-bold text-gray-800">AdminDashboard</h1>
                <div className="flex gap-3">
                    <button
                        onClick={() => navigate("/tasks")}
                        className="rounded-lg bg-blue-600 px-5 py-2 text-white hover:bg-blue-700"
                    >
                        Tasks
                    </button>
                    <button
                        onClick={() => navigate("/admin/adminproject")}
                        className="rounded-lg bg-purple-600 px-5 py-2 text-white hover:bg-purple-700"
                    >
                        Projects
                    </button>
                    <button
                        onClick={() => navigate("/admin/teamdetails")}
                        className="rounded-lg bg-indigo-600 px-5 py-2 text-white hover:bg-indigo-700"
                    >
                        Team Details
                    </button>
                </div>
            </div>

            <div className="overflow-x-auto rounded-xl bg-white p-6 shadow-md">
                <table className="w-full border-collapse text-left">
                    <thead>
                        <tr className="bg-gray-200">
                            <th className="p-3">S.No</th>
                            <th className="p-3">user id</th>
                            <th className="p-3">name</th>
                            <th className="p-3">email</th>
                            <th className="p-3">age</th>
                            <th className="p-3">action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {userdata.map((user, index) => (
                            <tr key={user._id} className="border-b">
                                <td className="p-3">{index + 1}</td>
                                <td className="p-3">{user._id}</td>
                                <td className="p-3">{user.name}</td>
                                <td className="p-3">{user.email}</td>
                                <td className="p-3">{user.age}</td>
                                <td className="p-3">
                                    <button
                                        onClick={() =>
                                            navigate("/tasks", {
                                                state: { selectedUserId: user._id }
                                            })
                                        }
                                        className="rounded bg-green-600 px-3 py-1 text-sm text-white hover:bg-green-700"
                                    >
                                        Allocate Task
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

export default Admindashboard;
