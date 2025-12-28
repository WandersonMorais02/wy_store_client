import { useLocation, useNavigate, Outlet } from "react-router-dom";
import { cookiesCheck } from "../lib/cookiesCheck";
import { useEffect, useState } from 'react';
import api from "../services/api";

export function CheckIsAuthenticated() {
  const location = useLocation();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function checkAll() {
      const token = cookiesCheck();
      // eslint-disable-next-line no-unused-vars
      const currentPath = location.pathname;

      const isValid = await validateToken(token);

      if (!isValid) {
        navigate('/login');
      } else {
        setIsLoading(false);
      }
    }

    checkAll();
  }, [location, navigate]);

  if (isLoading) return <div>Carregando...</div>;

  return <Outlet />;
}

async function validateToken(token) {
  if (!token) return false;

  try {
    await api.get(`/users/me`, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });
    return true;
  } catch (err) {
    console.error("Erro na validação do token:", err);
    return false;
  }
}