import { Outlet } from "react-router-dom";
import Header from "../components/partials/Header";

export default function PublicLayout() {
  return (
    <>
      <Header />
      <Outlet />
    </>
  );
}
