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
import AgentPage from "../pages/dashboard/AgentPage";
import ProtectedRoute from "./ProtectedRoute";
import CategoriesPage from "../pages/dashboard/CategoriesPage";

export default function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />

        <Route element={<ProtectedRoute />}>
          <Route element={<DashboardLayout />}>
            <Route index element={<RouterNavigate to="agente" replace />} />
            <Route path="usuarios" element={<UsersPage />} />
            <Route path="roles" element={<RolesPage />} />
            <Route path="categorias" element={<CategoriesPage />} />
            <Route path="pedidos" element={<OrdersPage />} />
            <Route path="pedidos/nuevo" element={<OrderCreatePage />} />
            <Route path="ventas" element={<SalesPage />} />
            <Route path="productos" element={<ProductsPage />} />
            <Route path="agente" element={<AgentPage />} />
            <Route path="reportes" element={<ReportsPage />} />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  );
}