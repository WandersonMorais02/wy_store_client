import { BrowserRouter, Routes, Route } from "react-router-dom";

import Home from "./pages/home";
import Product from "./pages/product";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";

import PublicLayout from "./layouts/PublicLayout";
import DashboardLayout from "./layouts/DashboardLayout";

import { CheckIsAuthenticated } from "./middlewares/checkIsAuthenticated";
import { CheckIsAdmin } from "./middlewares/CheckIsAdmin";

import NotFound from "./components/404";
import Register from "./pages/Register";
import Cart from "./pages/Cart";
import Favorites from "./pages/Favorites";
import CheckEmail from "./pages/CheckEmail";

export default function RoutesApp() {
  return (
    <BrowserRouter>
      <Routes>

        {/* 🌐 SITE PÚBLICO */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/product/:id" element={<Product />} />
          <Route path="/login" element={<Login />} />
          <Route path="/singin" element={<Register />} />
          <Route path="/check-email" element={<CheckEmail />} />
          
          <Route path="/cart" element={<Cart />} />
          <Route path="/favorites" element={<Favorites />} />


          <Route path="*" element={<NotFound />} />
        </Route>

        {/* 🔐 DASHBOARD ADMIN */}
        <Route element={<CheckIsAuthenticated />}>
          <Route element={<CheckIsAdmin />}>
            <Route element={<DashboardLayout />}>
              <Route path="/dashboard" element={<Dashboard />} />

              <Route path="*" element={<NotFound />} />
            </Route>
          </Route>
        </Route>

      </Routes>
    </BrowserRouter>
  );
}
