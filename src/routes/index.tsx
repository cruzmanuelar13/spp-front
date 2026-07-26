import { BrowserRouter, Navigate as RouterNavigate, Route, Routes } from "react-router-dom";

import LoginPage from "../pages/login/LoginPage";
import DashboardLayout from "../layouts/DashboardLayout";
import UsersPage from "../pages/dashboard/UsersPage";
import RolesPage from "../pages/dashboard/RolesPage";
import OrdersPage from "../pages/dashboard/OrdersPage";
import OrderCreatePage from "../pages/dashboard/OrderCreatePage";
import SalesPage from "../pages/dashboard/SalesPage";
import ProductsPage from "../pages/dashboard/ProductsPage";
import ReportsPage from "../pages/dashboard/ReportsPage";
import RegisterPage from "../pages/register/RegisterPage";
import ProtectedRoute from "./ProtectedRoute";
import UsersCreatePage from "../pages/dashboard/UsersCreatePage";
import ProductsCreatePage from "../pages/dashboard/ProductCreatePage";

export default function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        <Route element={<ProtectedRoute />}>
          <Route element={<DashboardLayout />}>
            <Route index element={<RouterNavigate to="usuarios" replace />} />
            <Route path="usuarios" element={<UsersPage />} />
            <Route path="usuarios/nuevo" element={<UsersCreatePage />} />
            <Route path="roles" element={<RolesPage />} />
            <Route path="pedidos" element={<OrdersPage />} />
            <Route path="pedidos/nuevo" element={<OrderCreatePage />} />
            <Route path="ventas" element={<SalesPage />} />
            <Route path="productos" element={<ProductsPage />} />
            <Route path="productos/nuevo" element={<ProductsCreatePage />} />
            <Route path="reportes" element={<ReportsPage />} />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  );
}