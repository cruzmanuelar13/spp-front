import React, { useEffect, useState } from 'react'
import { message, Space, Table, Typography } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import type { Category } from '../../types/categories';
import { categoriesService } from '../../services/categories.service';

const columns: ColumnsType<Category> = [
  { title: "ID", dataIndex: "id", key: "id", width: 80 },
  { title: "Nombre", dataIndex: "name", key: "name" },
  {
    title: "Descripción",
    dataIndex: "description",
    key: "description",
    render: (value: string | null) => value ?? "—",
  },
  {
    title: "Fecha de creación",
    dataIndex: "created_at",
    key: "created_at",
    render: (value: string) => new Date(value).toLocaleDateString("es-PE"),
  },
];

const CategoriesPage = () => {

  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [total, setTotal] = useState(0);
  const [ openCreateCategory, setOpenCreateCategory ] = useState(false)

  const fetchCategories = async (currentPage: number, currentLimit: number) => {
    setLoading(true);
    try {
      const response = await categoriesService.all(currentPage, currentLimit);
      setCategories(response.data.data);
      setTotal(response.data.meta.total);
    } catch (error) {
      message.error("Error al cargar las categorías");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories(page, limit);
  }, [page, limit]);

  return (
    <div className="dashboard-page-stack">
      <Space align="center" style={{ justifyContent: "space-between", width: "100%", flexWrap: "wrap" }}>
        <div>
          <Typography.Title level={2} style={{ marginBottom: 8, color: "#5b3327" }}>
            Categorías
          </Typography.Title>
        </div>
        <button
          onClick={() => setOpenCreateCategory(true)} 
          className="dashboard-create-link hover:!text-white cursor-pointer"
        >
          Registrar categoría
        </button>
      </Space>

      <Table
        columns={columns}
        dataSource={categories}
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
    </div>
  );
}

export default CategoriesPage