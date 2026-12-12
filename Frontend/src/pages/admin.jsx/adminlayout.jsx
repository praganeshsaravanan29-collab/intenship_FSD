import { Link, Outlet } from "react-router-dom";

function Adminlayout() {
    return (
        <div>
            <nav className="flex gap-4 bg-white p-4 shadow">
                <Link to={"Admindashboard"} className="font-medium text-blue-600 hover:underline">
                    Admindashboard
                </Link>
                <Link to={"/tasks"} className="font-medium text-blue-600 hover:underline">
                    Tasks
                </Link>
                <Link to={"adminproject"} className="font-medium text-blue-600 hover:underline">
                    Projects
                </Link>
                <Link to={"teamdetails"} className="font-medium text-blue-600 hover:underline">
                    Team Details
                </Link>
                <Link to={"Settings"} className="font-medium text-blue-600 hover:underline">
                    Settings
                </Link>
                <Link to={"userdetails"} className="font-medium text-blue-600 hover:underline">
                    userdetails
                </Link>
            </nav>
            <Outlet />
        </div>
    );
}

export default Adminlayout;
