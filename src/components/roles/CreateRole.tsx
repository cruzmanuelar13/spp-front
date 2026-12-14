import React, { useEffect, useState } from 'react'
import { Button, Form, Input, message, Modal, Select, Typography, Tag } from 'antd'
import { useNavigate } from 'react-router-dom';
import type { Permission } from '../../types/permissions';
import { permissionsService } from '../../services/permissions.service';
import { rolesService } from '../../services/roles.service';

interface CreateRoleProps {
  openCreateRole: boolean;
  setOpenCreateRole: React.Dispatch<React.SetStateAction<boolean>>;
}

interface CreateRoleForm {
  name: string;
  description: string;
  permissions: number[];
}

const CreateRole = ({ openCreateRole, setOpenCreateRole }: CreateRoleProps) => {

  const navigate = useNavigate();
  const [form] = Form.useForm<CreateRoleForm>();
  const selectedPermissions = Form.useWatch("permissions", form) || [];
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [loadingPermissions, setLoadingPermissions] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleRemove = (id: number) => {
    const updated = selectedPermissions.filter((permId: number) => permId !== id);
    form.setFieldValue("permissions", updated);
  };

  useEffect(() => {
    const fetchRoles = async () => {
      
      setLoadingPermissions(true);
      try {
        const response = await permissionsService.all(1, 100);
        setPermissions(response.data.data);
      } catch (error) {
        message.error("Error al cargar los permisos");
      } finally {
        setLoadingPermissions(false);
      }
    };

    fetchRoles();
  }, []);

  const onFinish = async (values: CreateRoleForm) => {
    setSubmitting(true);
    try {
      await rolesService.create(values);
      message.success("Rol creado correctamente");
      navigate("/roles");
    } catch (error: any) {
      const errorMessage =
        error?.response?.data?.message ?? "Error al crear el rol";
      message.error(
        Array.isArray(errorMessage) ? errorMessage.join(", ") : errorMessage
      );
    } finally {
      setSubmitting(false);
    }
  };

  const closeModal = () => {
    form.resetFields();
    setOpenCreateRole(false)
  }

  return (
    <Modal
      open={openCreateRole}
      onCancel={closeModal}
      footer={null}
    >
      <Typography.Title
        level={3} style={{ marginBottom: 8, color: "#5b3327" }}
        className='text-center'
      >
        Agregar rol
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
          <Input placeholder="Nombre del rol" />
        </Form.Item>


        <Form.Item
          label="Descripción"
          name="description"
          rules={[{ required: true, message: "La descripción es obligatoria" }]}
        >
          <Input placeholder="Descripción del rol" />
        </Form.Item>

        <Form.Item
          label="Permisos"
          name="permissions"
          rules={[{ required: true, message: "Selecciona al menos un permiso" }]}
        >
          <Select
            mode="multiple"
            placeholder="Selecciona los permisos"
            loading={loadingPermissions}
            options={permissions.map((role) => ({
              value: role.id,
              label: role.name,
            }))}
            maxTagCount={0}
            maxTagPlaceholder={() =>
              selectedPermissions.length > 0 ? `${selectedPermissions.length} seleccionados` : null
            }
          />
        </Form.Item>

        <div className='mb-4'>
          <div>Permisos seleccionados:</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 8 }}>
            {selectedPermissions.map((id: number) => {
              const rol = permissions.find((p) => p.id === id);
              if (!rol) return null;

              return (
                <Tag className='!text-md' key={id} closable onClose={() => handleRemove(id)}>
                  {rol.name}
                </Tag>
              );
            })}
          </div>
        </div>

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

export default CreateRole