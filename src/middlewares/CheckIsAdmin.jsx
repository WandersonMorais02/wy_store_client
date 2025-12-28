import { useEffect, useState } from "react";
import { useNavigate, Outlet } from "react-router-dom";
import api from "../services/api";
import { cookiesCheck } from "../lib/cookiesCheck";

export function CheckIsAdmin() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function checkRole() {
      const token = cookiesCheck();
      if (!token) {
        navigate("/login");
        return;
      }

      try {
        const { data } = await api.get("/users/me", {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (data.role !== "ADMIN") {
          navigate("/");
          return;
        }

        setLoading(false);
      } catch {
        navigate("/login");
      }
    }

    checkRole();
  }, [navigate]);

  if (loading) return <div>Carregando...</div>;

  return <Outlet />;
}
