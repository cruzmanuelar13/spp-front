import { Card, Space, Table, Tag, Typography } from "antd";
import type { ColumnsType } from "antd/es/table";
import { Link } from "react-router-dom";

type OrderRow = {
  key: string;
  customer: string;
  phone: string;
  delivery: string;
  product: string;
  quantity: number;
  status: string;
};

const columns: ColumnsType<OrderRow> = [
  { title: "Cliente", dataIndex: "customer", key: "customer" },
  { title: "Teléfono", dataIndex: "phone", key: "phone" },
  { title: "Entrega", dataIndex: "delivery", key: "delivery" },
  { title: "Producto", dataIndex: "product", key: "product" },
  { title: "Cantidad", dataIndex: "quantity", key: "quantity" },
  {
    title: "Estado",
    dataIndex: "status",
    key: "status",
    render: (value: string) => <Tag color="orange">{value}</Tag>,
  },
];

const dataSource: OrderRow[] = [
  {
    key: "1",
    customer: "María López",
    phone: "987 654 321",
    delivery: "Hoy 5:00 p. m.",
    product: "Torta de chocolate",
    quantity: 1,
    status: "Pendiente",
  },
  {
    key: "2",
    customer: "Carlos Herrera",
    phone: "912 345 678",
    delivery: "Mañana 10:30 a. m.",
    product: "Cupcakes surtidos",
    quantity: 24,
    status: "Confirmado",
  },
];

export default function OrdersPage() {
  return (
    <div className="dashboard-page-stack">
      <Space align="center" style={{ justifyContent: "space-between", width: "100%", flexWrap: "wrap" }}>
        <div>
          <Typography.Title level={2} style={{ marginBottom: 8, color: "#5b3327" }}>
            Pedidos
          </Typography.Title>
        </div>
        <Link to="/dashboard/pedidos/nuevo" className="dashboard-create-link">
          Registrar pedido
        </Link>
      </Space>

      <Card className="order-table-card">
        <Table columns={columns} dataSource={dataSource} pagination={false} />
      </Card>
    </div>
  );
}