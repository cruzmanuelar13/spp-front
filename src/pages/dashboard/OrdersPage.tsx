import { Card, Space, Table, Tag, Typography, message, Modal, Descriptions, Select, Button } from "antd";
import type { ColumnsType } from "antd/es/table";
import { Link } from "react-router-dom";
import type { Sale, SaleStatus } from "../../types/sales";
import type { SaleDetail } from "../../types/sales";
import { useEffect, useState } from "react";
import { salesService } from "../../services/sales.service";
import { Plus } from "lucide-react";

const statusColors: Record<SaleStatus, string> = {
  pendiente: "orange",
  confirmado: "blue",
  en_preparacion: "purple",
  listo: "cyan",
  entregado: "green",
  cancelado: "red",
};

const statusLabels: Record<SaleStatus, string> = {
  pendiente: "Pendiente",
  confirmado: "Confirmado",
  en_preparacion: "En preparación",
  listo: "Listo",
  entregado: "Entregado",
  cancelado: "Cancelado",
};

const statusOptions = Object.entries(statusLabels).map(([value, label]) => ({
  value,
  label,
}));


export default function OrdersPage() {

  const [sales, setSales] = useState<Sale[]>([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [total, setTotal] = useState(0);

  const [modalOpen, setModalOpen] = useState(false);
  const [selectedSale, setSelectedSale] = useState<SaleDetail | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState<SaleStatus | undefined>(undefined);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  const fetchSales = async (currentPage: number, currentLimit: number) => {
    setLoading(true);
    try {
      const response = await salesService.all(currentPage, currentLimit);
      setSales(response.data.data);
      setTotal(response.data.meta.total);
    } catch (error) {
      message.error("Error al cargar los pedidos");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSales(page, limit);
  }, [page, limit]);

  const openOrderDetail = async (saleId: number) => {
    setModalOpen(true);
    setLoadingDetail(true);
    try {
      const response = await salesService.getOne(saleId);
      setSelectedSale(response.data);
      setSelectedStatus(response.data.status);
    } catch (error) {
      message.error("Error al cargar el detalle del pedido");
      setModalOpen(false);
    } finally {
      setLoadingDetail(false);
    }
  };

  const handleUpdateStatus = async () => {
    if (!selectedSale || !selectedStatus) return;

    setUpdatingStatus(true);
    try {
      await salesService.updateStatus(selectedSale.id, selectedStatus);
      message.success("Estado actualizado correctamente");
      setModalOpen(false);
      fetchSales(page, limit); // refresca la tabla con el nuevo estado
    } catch (error: any) {
      const errorMessage =
        error?.response?.data?.message ?? "Error al actualizar el estado";
      message.error(
        Array.isArray(errorMessage) ? errorMessage.join(", ") : errorMessage
      );
    } finally {
      setUpdatingStatus(false);
    }
  };

  const columns: ColumnsType<Sale> = [
    { title: "ID", dataIndex: "id", key: "id", width: 80 },
    {
      title: "Cliente",
      key: "customer",
      render: (_, record) => record.client?.name ?? "—",
    },
    {
      title: "Teléfono",
      key: "phone",
      render: (_, record) => record.client?.phone ?? "—",
    },
    {
      title: "Dirección de entrega",
      dataIndex: "address_delivery",
      key: "address_delivery",
    },
    {
      title: "Método de pago",
      dataIndex: "payment_method",
      key: "payment_method",
      render: (value: string) => value.charAt(0).toUpperCase() + value.slice(1),
    },
    {
      title: "Total",
      dataIndex: "total",
      key: "total",
      render: (value: number) => `S/ ${Number(value).toFixed(2)}`,
    },
    {
      title: "Estado",
      dataIndex: "status",
      key: "status",
      render: (value: SaleStatus) => (
        <Tag color={statusColors[value]}>{statusLabels[value]}</Tag>
      ),
    },
    {
      title: "Fecha de entrega",
      dataIndex: "sale_date",
      key: "sale_date",
      render: (value: string) => new Date(value).toLocaleDateString("es-PE"),
    },
    {
      title: "Acciones",
      key: "actions",
      render: (_, record) => (
        <Button type="link" onClick={() => openOrderDetail(record.id)}>
          Ver detalle
        </Button>
      ),
    },
  ];

  return (
    <div className="dashboard-page-stack">
      <Space align="center" style={{ justifyContent: "space-between", width: "100%", flexWrap: "wrap" }}>
        <div>
          <Typography.Title level={2} style={{ marginBottom: 8, color: "#5b3327" }}>
            Pedidos
          </Typography.Title>
        </div>
      </Space>

      <Table
        columns={columns}
        dataSource={sales}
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

      <Modal
        title={`Detalle del pedido #${selectedSale?.id ?? ""}`}
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        footer={[
          <Button key="cancel" onClick={() => setModalOpen(false)}>
            Cerrar
          </Button>,
          <Button
            key="save"
            type="primary"
            loading={updatingStatus}
            disabled={selectedStatus === selectedSale?.status}
            onClick={handleUpdateStatus}
          >
            Guardar estado
          </Button>,
        ]}
        loading={loadingDetail}
        width={700}
      >
        {selectedSale && (
          <>
            <Descriptions column={2} bordered size="small" className="mb-4">
              <Descriptions.Item label="Cliente" span={2}>
                {selectedSale.client.name}
              </Descriptions.Item>
              <Descriptions.Item label="Teléfono">
                {selectedSale.client.phone}
              </Descriptions.Item>
              <Descriptions.Item label="Método de pago">
                {selectedSale.payment_method}
              </Descriptions.Item>
              <Descriptions.Item label="Dirección de entrega" span={2}>
                {selectedSale.address_delivery}
              </Descriptions.Item>
              <Descriptions.Item label="Fecha de entrega">
                {new Date(selectedSale.sale_date).toLocaleString("es-PE")}
              </Descriptions.Item>
              <Descriptions.Item label="Total">
                S/ {Number(selectedSale.total).toFixed(2)}
              </Descriptions.Item>
            </Descriptions>

            <Typography.Title level={5} className="mt-4">
              Productos
            </Typography.Title>
            <Table
              dataSource={selectedSale.sale_details}
              rowKey="id"
              pagination={false}
              size="small"
              columns={[
                {
                  title: "Producto",
                  key: "product",
                  render: (_, item) => item.product.name,
                },
                { title: "Cantidad", dataIndex: "quantity", key: "quantity" },
                {
                  title: "Precio unitario",
                  dataIndex: "unit_price",
                  key: "unit_price",
                  render: (value: number) => `S/ ${Number(value).toFixed(2)}`,
                },
                {
                  title: "Subtotal",
                  dataIndex: "subtotal",
                  key: "subtotal",
                  render: (value: number) => `S/ ${Number(value).toFixed(2)}`,
                },
              ]}
            />

            <div className="mt-4">
              <Typography.Text strong>Cambiar estado:</Typography.Text>
              <Select
                value={selectedStatus}
                onChange={(value) => setSelectedStatus(value)}
                options={statusOptions}
                style={{ width: "100%", marginTop: 8 }}
              />
            </div>
          </>
        )}
      </Modal>
    </div>
  );
}