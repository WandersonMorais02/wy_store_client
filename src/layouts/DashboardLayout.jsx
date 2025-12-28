import { Outlet } from "react-router-dom";
import DashboardHeader from "../components/DashboardHeader.jsx";

export default function DashboardLayout() {
  return (
    <>
      <DashboardHeader />
      <Outlet />
    </>
  );
}
