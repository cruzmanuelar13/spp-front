import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, Form, Input, InputNumber, Select, Button, Typography, message } from "antd";
import { categoriesService } from "../../services/categories.service";
import { productsService } from "../../services/products.service";
import type { Category } from "../../types/categories";

interface CreateProductForm {
  name: string;
  description?: string;
  price: number;
  category_id: number;
}

const ProductsCreatePage = () => {
  const navigate = useNavigate();
  const [form] = Form.useForm<CreateProductForm>();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loadingCategories, setLoadingCategories] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchCategories = async () => {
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

    fetchCategories();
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
        Registrar producto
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

          <Form.Item>
            <Button type="primary" htmlType="submit" loading={submitting}>
              Registrar producto
            </Button>
          </Form.Item>
        </Form>
      </Card>
    </div>
  );
};

export default ProductsCreatePage;