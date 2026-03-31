import { useSelector } from "react-redux";
import AdminDashboard from "./AdminDashboard";
import EmployeeDashboard from "./EmployeeDashboard";
import { RootState } from "../../store/store";

function Dashboard() {
    const { user } = useSelector((state: RootState) => state.auth);


  return (
    <>{user?.isWorkspaceAdmin ? <AdminDashboard /> : <EmployeeDashboard />}</>
  );
}

export default Dashboard;
