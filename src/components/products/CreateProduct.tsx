import { Button, Card, Form, Input, InputNumber, message, Modal, Select, Typography } from 'antd';
import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom';
import type { Category } from '../../types/categories';
import { categoriesService } from '../../services/categories.service';
import { productsService } from '../../services/products.service';

interface CreateProductProps {
  openCreateProduct: boolean;
  setOpenCreateProduct: React.Dispatch<React.SetStateAction<boolean>>;
}

interface CreateProductForm {
  name: string;
  description: string;
  category_id: number;
  price: number;
}

const CreateProduct = ({ openCreateProduct, setOpenCreateProduct }: CreateProductProps) => {

  const navigate = useNavigate();
  const [form] = Form.useForm<CreateProductForm>();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loadingCategories, setLoadingCategories] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchRoles = async () => {
      setLoadingCategories(true);
      try {
        const response = await categoriesService.all(1, 100);
        setCategories(response.data.data);
      } catch (error) {
        message.error("Error al cargar las categorías");
      } finally {
        setLoadingCategories(false);
      }
    };

    fetchRoles();
  }, []);

  const onFinish = async (values: CreateProductForm) => {

    setSubmitting(true);
    try {
      await productsService.create(values);
      message.success("Producto creado correctamente");
      navigate("/productos");
    } catch (error: any) {
      const errorMessage =
        error?.response?.data?.message ?? "Error al crear el producto";
      message.error(Array.isArray(errorMessage) ? errorMessage.join(", ") : errorMessage);
    } finally {
      setSubmitting(false);
    }
  };

  const closeModal = () => {
    form.resetFields();
    setOpenCreateProduct(false)
  }

  return (
    <Modal
      open={openCreateProduct}
      onCancel={closeModal}
      footer={null}
    >
      <Typography.Title
        level={3}
        style={{ marginBottom: 8, color: "#5b3327" }}
        className='text-center'
      >
        Registrar producto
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
          <Input placeholder="Nombre del producto" />
        </Form.Item>

        <Form.Item label="Descripción" name="description">
          <Input.TextArea placeholder="Descripción del producto" rows={3} />
        </Form.Item>

        <Form.Item
          label="Precio"
          name="price"
          rules={[{ required: true, message: "El precio es obligatorio" }]}
        >
          <InputNumber
            min={0}
            step={0.01}
            placeholder="0.00"
            style={{ width: "100%" }}
            prefix="S/"
          />
        </Form.Item>

        <Form.Item
          label="Categoría"
          name="category_id"
          rules={[{ required: true, message: "Selecciona una categoría" }]}
        >
          <Select
            placeholder="Selecciona una categoría"
            loading={loadingCategories}
            options={categories.map((category) => ({
              value: category.id,
              label: category.name,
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

export default CreateProduct