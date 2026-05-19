import { Navigate } from "react-router-dom";
import Dashboard from "./Dashboard";
import { useRole } from "@/components/role-provider";

const Index = () => {
  const { role } = useRole();
  if (role === "Tenant") return <Navigate to="/my" replace />;
  if (role === "Guest") return <Navigate to="/explore" replace />;
  return <Dashboard />;
};

export default Index;
