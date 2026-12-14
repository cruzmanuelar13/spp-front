import { Layout, Menu, type MenuProps } from "antd";
import {
  BarChart3,
  Box,
  Store,
  ShieldCheck,
  Users,
  TrendingUpDown,
  LogOut,
  ClipboardList,
  PlusCircle,
  List,
  FileSpreadsheet,
  Grid3x2,
  Bot
} from "lucide-react";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import "./DashboardLayout.css";
import { useAuthStore } from "../store/auth.store";

const { Header, Sider, Content } = Layout;

type MenuItem = Required<MenuProps>["items"][number];

function buildItem(
  label: React.ReactNode,
  key: string,
  icon?: React.ReactNode,
  children?: MenuItem[]
): MenuItem {
  return { key, icon, children, label } as MenuItem;
}

const menuItems: MenuItem[] = [
  buildItem(<Link to="/agente">Agente Inteligente</Link>, "agente", <Bot size={18} />),
  buildItem(<Link to="/usuarios">Usuarios</Link>, "usuarios", <Users size={18} />),
  buildItem(<Link to="/roles">Roles</Link>, "roles", <ShieldCheck size={18} />),
  buildItem(
    "Pedidos",
    "pedidos",
    <ClipboardList size={18} />,
    [
      buildItem(<Link to="/pedidos">Ver pedidos</Link>, "pedidos-list", <List size={16} />),
      buildItem(<Link to="/pedidos/nuevo">Registrar pedido</Link>, "pedidos-new", <PlusCircle size={16} />),
    ]
  ),
  buildItem(<Link to="/ventas">Ventas</Link>, "ventas", <FileSpreadsheet size={18} />),
  buildItem(<Link to="/categorias">Categorías</Link>, "categorias", <Grid3x2 size={18} />),
  buildItem(<Link to="/productos">Productos</Link>, "productos", <Box size={18} />),
  buildItem(<Link to="/reportes">Reportes</Link>, "reportes", <BarChart3 size={18} />),
];

export default function DashboardLayout() {

  const navigate = useNavigate();
  const logout = useAuthStore((state) => state.logout);

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  const location = useLocation();

  const pathParts = location.pathname.split("/");

  const selectedKey =
    pathParts[1] === "pedidos" && pathParts[2] === "nuevo"
      ? "pedidos-new"
      : pathParts[1] === "pedidos"
        ? "pedidos-list"
        : pathParts[1] ?? "agente";

  const openKeys = pathParts[1] === "pedidos" ? ["pedidos"] : [];

  return (
    <Layout className="dashboard-shell">
      <Sider width={256} className="dashboard-sider" breakpoint="lg" collapsedWidth={0}>
        <div className="dashboard-brand">
          <div className="dashboard-brand__mark">
            <TrendingUpDown size={18} />
          </div>
          <div>
            <strong>SPP</strong>
          </div>
        </div>

        <Menu
          mode="inline"
          key={location.pathname}
          selectedKeys={[selectedKey]}
          defaultOpenKeys={openKeys}
          items={menuItems}
          className="dashboard-menu"
        />
      </Sider>

      <Layout className="dashboard-main">
        <Header className="dashboard-header">
          <div className="dashboard-header__left">
            <Store size={18} />
            <span>Pastelería ABC</span>
          </div>
          <div className="dashboard-header__right">
            <button onClick={handleLogout} className="dashboard-logout-button cursor-pointer">
              <LogOut size={16} />
              Cerrar sesión
            </button>
          </div>
        </Header>

        <Content className="dashboard-content">
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
}