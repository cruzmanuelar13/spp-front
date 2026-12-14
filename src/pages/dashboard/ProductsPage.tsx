import { useEffect, useState } from "react";
import { Card, Space, Table, Tag, Typography, message } from "antd";
import type { ColumnsType } from "antd/es/table";
import { Link } from "react-router-dom";
import type { Product } from "../../types/products";
import { productsService } from "../../services/products.service";
import CreateProduct from "../../components/products/CreateProduct";

const columns: ColumnsType<Product> = [
  { title: "ID", dataIndex: "id", key: "id", width: 80 },
  { title: "Nombre", dataIndex: "name", key: "name" },
  {
    title: "Categoría",
    key: "category",
    render: (_, record) => (
      <Tag color="blue">{record.category?.name ?? "Sin categoría"}</Tag>
    ),
  },
  {
    title: "Descripción",
    dataIndex: "description",
    key: "description",
    render: (value: string | null) => value ?? "—",
  },
  {
    title: "Precio",
    dataIndex: "price",
    key: "price",
    render: (value: number) => `S/ ${Number(value).toFixed(2)}`,
  },
  {
    title: "Fecha de creación",
    dataIndex: "created_at",
    key: "created_at",
    render: (value: string) => new Date(value).toLocaleDateString("es-PE"),
  },
];

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [total, setTotal] = useState(0);
  const [ openCreateProduct, setOpenCreateProduct ] = useState(false)

  const fetchProducts = async (currentPage: number, currentLimit: number) => {
    setLoading(true);
    try {
      const response = await productsService.all(currentPage, currentLimit);
      setProducts(response.data.data);
      setTotal(response.data.meta.total);
    } catch (error) {
      message.error("Error al cargar los productos");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts(page, limit);
  }, [page, limit]);

  return (
    <div className="dashboard-page-stack">
      <Space align="center" style={{ justifyContent: "space-between", width: "100%", flexWrap: "wrap" }}>
        <div>
          <Typography.Title level={2} style={{ marginBottom: 8, color: "#5b3327" }}>
            Productos
          </Typography.Title>
        </div>
        <button
          onClick={() => setOpenCreateProduct(true)} 
          className="dashboard-create-link hover:!text-white cursor-pointer"
        >
          Registrar producto
        </button>
      </Space>

      <Table
        columns={columns}
        dataSource={products}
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

      <CreateProduct
        openCreateProduct={openCreateProduct}
        setOpenCreateProduct={setOpenCreateProduct}
      />
    </div>
  );
}