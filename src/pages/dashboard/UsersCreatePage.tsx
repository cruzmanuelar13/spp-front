import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, Form, Input, Select, Button, Typography, message } from "antd";
import { rolesService } from "../../services/roles.service";
import { usersService } from "../../services/users.service";
import type { Role } from "../../types/roles";

interface CreateUserForm {
  name: string;
  email: string;
  password: string;
  role_id: number;
}

const UsersCreatePage = () => {
  const navigate = useNavigate();
  const [form] = Form.useForm<CreateUserForm>();
  const [roles, setRoles] = useState<Role[]>([]);
  const [loadingRoles, setLoadingRoles] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchRoles = async () => {
      setLoadingRoles(true);
      try {
        const response = await rolesService.all(1, 100);
        setRoles(response.data.data);
      } catch (error) {
        message.error("Error al cargar los roles");
      } finally {
        setLoadingRoles(false);
      }
    };

    fetchRoles();
  }, []);

  const onFinish = async (values: CreateUserForm) => {
    setSubmitting(true);
    try {
      await usersService.create(values);
      message.success("Usuario creado correctamente");
      navigate("/usuarios");
    } catch (error: any) {
      const errorMessage =
        error?.response?.data?.message ?? "Error al crear el usuario";
      message.error(
        Array.isArray(errorMessage) ? errorMessage.join(", ") : errorMessage
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="dashboard-page-stack">
      <Typography.Title level={2} style={{ marginBottom: 8, color: "#5b3327" }}>
        Registrar usuario
      </Typography.Title>

      <Card className="order-table-card">
        <Form
          form={form}
          layout="vertical"
          onFinish={onFinish}
          className="max-w-md"
        >
          <Form.Item
            label="Nombre"
            name="name"
            rules={[{ required: true, message: "El nombre es obligatorio" }]}
          >
            <Input placeholder="Nombre de usuario" />
          </Form.Item>

          <Form.Item
            label="Email"
            name="email"
            rules={[
              { required: true, message: "El email es obligatorio" },
              { type: "email", message: "Debe ser un email válido" },
            ]}
          >
            <Input placeholder="usuario@example.com" />
          </Form.Item>

          <Form.Item
            label="Contraseña"
            name="password"
            rules={[
              { required: true, message: "La contraseña es obligatoria" },
              { min: 6, message: "Debe tener al menos 6 caracteres" },
            ]}
          >
            <Input.Password placeholder="********" />
          </Form.Item>

          <Form.Item
            label="Rol"
            name="role_id"
            rules={[{ required: true, message: "Selecciona un rol" }]}
          >
            <Select
              placeholder="Selecciona un rol"
              loading={loadingRoles}
              options={roles.map((role) => ({
                value: role.id,
                label: role.name,
              }))}
            />
          </Form.Item>

          <Form.Item>
            <Button type="primary" htmlType="submit" loading={submitting}>
              Registrar usuario
            </Button>
          </Form.Item>
        </Form>
      </Card>
    </div>
  );
};

export default UsersCreatePage;