import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Table, Space, Typography, message, Button } from "antd";
import type { ColumnsType } from "antd/es/table";
import { rolesService } from "../../services/roles.service";
import type { Role } from "../../types/roles";
import { formatDate } from "../../utils/date";
import {
  Plus,
  UserKey,
} from "lucide-react";
import CreateRole from "../../components/roles/CreateRole";

export default function RolesPage() {
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [total, setTotal] = useState(0);
  const [ openCreateRole, setOpenCreateRole ] = useState(false)

  const fetchRoles = async (currentPage: number, currentLimit: number) => {
    setLoading(true);
    try {
      const response = await rolesService.all(currentPage, currentLimit);
      setRoles(response.data.data);
      setTotal(response.data.meta.total);
    } catch (error) {
      message.error("Error al cargar los roles");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRoles(page, limit);
  }, [page, limit]);

  const columns: ColumnsType<Role> = [
    {
      title: "ID",
      dataIndex: "id",
      key: "id",
      width: 80,
    },
    {
      title: "Nombre",
      dataIndex: "name",
      key: "name",
    },
    {
      title: "Descripción",
      dataIndex: "description",
      key: "description",
      render: (value: string | null) => value ?? "—",
    },
    {
      title: "Permisos",
      dataIndex: "permissions",
      key: "permissions",
      render: (value: string | null) => {
        return (
          <div className="flex justify-center">
            <button className="flex items-center gap-2 bg-[#5496db] text-white px-2 rounded-md cursor-pointer">Ver</button>
          </div>
        )
      },
    },
    {
      title: "Fecha de creación",
      dataIndex: "created_at",
      key: "created_at",
      render: (value: string) => formatDate(value),
    },
  ];

  return (
    <div className="dashboard-page-stack">
      <Space
        align="center"
        style={{ justifyContent: "space-between", width: "100%", flexWrap: "wrap" }}
      >
        <div>
          <Typography.Title level={2} style={{ marginBottom: 8, color: "#5b3327" }}>
            Roles
          </Typography.Title>
        </div>
        <button
          className="dashboard-create-link group flex gap-1 items-center overflow-hidden shadow-2xl hover:!text-white hover:!bg-[#833620] cursor-pointer"
          onClick={() => setOpenCreateRole(true)}
        >
          <Plus size={16} className="shrink-0" />
          <div>
            Agregar rol
          </div>
        </button>
      </Space>

      <Table
        columns={columns}
        dataSource={roles}
        rowKey="id"
        loading={loading}
        pagination={{
          current: page,
          pageSize: limit,
          total: total,
          showSizeChanger: true,
          pageSizeOptions: ["10", "20", "50"],
          onChange: (newPage, newPageSize) => {
            setPage(newPage);
            setLimit(newPageSize);
          },
        }}
      />

      <CreateRole
        openCreateRole={openCreateRole}
        setOpenCreateRole={setOpenCreateRole}
      />
    </div>
  );
}