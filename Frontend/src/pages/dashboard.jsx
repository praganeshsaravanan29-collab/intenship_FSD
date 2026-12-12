import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Api from "../components/api";

function Dashboard() {

    const [userdata, setUserdata] = useState([]);
    const navigate = useNavigate();

    useEffect(() => {

        const getdata = async () => {

            try {

                const token = localStorage.getItem("token");

                const response = await Api.get("/api/user/getuserbyid", {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });

                console.log(response.data);

                if (response.data.success === true) {
                    setUserdata([response.data.data]);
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

            {/* Dashboard Heading */}
            <div className="flex justify-between items-center mb-8">

                <h1 className="text-3xl font-bold text-gray-800">
                    Dashboard
                </h1>

                <div className="flex gap-3">
                    <button
                        onClick={() => navigate("/team")}
                        className="bg-indigo-600 text-white px-5 py-2 rounded-lg hover:bg-indigo-700"
                    >
                        Team
                    </button>
                    <button
                        onClick={() => navigate("/projects")}
                        className="bg-purple-600 text-white px-5 py-2 rounded-lg hover:bg-purple-700"
                    >
                        Projects
                    </button>
                    {/* Navigate to Task Page */}
                    <button
                        onClick={() => navigate("/tasks")}
                        className="bg-blue-600 text-white px-5 py-2 rounded-lg hover:bg-blue-700"
                    >
                        View Tasks
                    </button>
                </div>

            </div>

            {/* User Details */}
            <div className="bg-white p-6 rounded-xl shadow-md">

                <h2 className="text-xl font-semibold mb-5">
                    My Profile Details
                </h2>

                <div className="overflow-x-auto">

                    <table className="w-full text-left border-collapse">

                        <thead>
                            <tr className="bg-gray-200">
                                <th className="p-3">S.No</th>
                                <th className="p-3">User ID</th>
                                <th className="p-3">Name</th>
                                <th className="p-3">Email</th>
                                <th className="p-3">Age</th>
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

                                </tr>

                            ))}

                        </tbody>

                    </table>

                </div>

            </div>

        </div>
    );
}

export default Dashboard;
