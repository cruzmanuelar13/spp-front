import { useEffect, useState } from "react";
import { Button, Card, Space, Table, Tag, Typography, message } from "antd";
import type { ColumnsType } from "antd/es/table";
import { usersService } from "../../services/users.service";
import type { User } from "../../types/users";
import { Link } from "react-router-dom";
import { formatDate } from "../../utils/date";
import { FileUp, Plus } from "lucide-react";
import CreateUser from "../../components/users/CreateUser";

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [total, setTotal] = useState(0);
  const [ openCreateUser, setOpenCreateUser ] = useState(false)

  const fetchUsers = async (currentPage: number, currentLimit: number) => {
    setLoading(true);
    try {
      const response = await usersService.all(currentPage, currentLimit);
      setUsers(response.data.data);
      setTotal(response.data.meta.total);
    } catch (error) {
      message.error("Error al cargar los usuarios");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers(page, limit);
  }, [page, limit]);

  const columns: ColumnsType<User> = [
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
      title: "Correo",
      dataIndex: "email",
      key: "email",
    },
    {
      title: "Rol",
      dataIndex: "role",
      key: "role",
      render: (role: User["role"]) => (
        <Tag color={role?.name === "admin" ? "red" : "blue"}>
          {role?.name ?? "Sin rol"}
        </Tag>
      ),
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

      <Space align="center" style={{ justifyContent: "space-between", width: "100%", flexWrap: "wrap" }}>
        <div>
          <Typography.Title level={2} style={{ marginBottom: 8, color: "#5b3327" }}>
            Usuarios
          </Typography.Title>
        </div>
        <button
          className="dashboard-create-link group flex gap-1 items-center overflow-hidden shadow-2xl hover:!text-white hover:!bg-[#833620] cursor-pointer"
          onClick={() => setOpenCreateUser(true)}
        >
          <Plus size={16} className="shrink-0" />
          <div>
            Agregar usuario
          </div>
        </button>
      </Space>

      <Table
        columns={columns}
        dataSource={users}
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
      <CreateUser
        openCreateUser={openCreateUser}
        setOpenCreateUser={setOpenCreateUser}
      />
    </div>
  );
}