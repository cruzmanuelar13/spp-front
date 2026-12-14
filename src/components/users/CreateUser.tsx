import React from 'react'
import { Modal } from 'antd'
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Form, Input, Select, Button, Typography, message } from "antd";
import type { Role } from '../../types/roles';
import { rolesService } from '../../services/roles.service';
import { usersService } from '../../services/users.service';

interface CreateUserProps {
  openCreateUser: boolean;
  setOpenCreateUser: React.Dispatch<React.SetStateAction<boolean>>;
}

interface CreateUserForm {
  name: string;
  email: string;
  password: string;
  role_id: number;
}

const CreateUser = ({ openCreateUser, setOpenCreateUser }: CreateUserProps) => {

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
  
  const closeModal = () => {
    form.resetFields();
    setOpenCreateUser(false)
  }

  return (
    <Modal
      open={openCreateUser} 
      onCancel={closeModal}
      footer={null}
    >
      <Typography.Title 
        level={3} style={{ marginBottom: 8, color: "#5b3327" }}
        className='text-center'
      >
        Agregar usuario
      </Typography.Title>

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
          <Input placeholder="Nombre del usuario" />
        </Form.Item>

        <Form.Item
          label="Correo"
          name="email"
          rules={[
            { required: true, message: "El correo es obligatorio" },
            { type: "email", message: "Debe ser un correo válido" },
          ]}
        >
          <Input placeholder="usuario@ejemplo.com" />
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

        <div className='flex justify-center gap-2'>
          <Button onClick={closeModal}>Cancelar</Button>
          <Form.Item className='!mb-0'>
            <Button type="primary" htmlType="submit" loading={submitting}>
              Guardar
            </Button>
          </Form.Item>
        </div>
      </Form>
    </Modal>
  )
}

export default CreateUser