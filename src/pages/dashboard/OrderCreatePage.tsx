import { Card, Col, DatePicker, Form, Input, InputNumber, Row, Select, TimePicker, Typography } from "antd";

const paymentMethods = [
  { label: "Efectivo", value: "efectivo" },
  { label: "Tarjeta", value: "tarjeta" },
  { label: "Transferencia", value: "transferencia" },
  { label: "Yape / Plin", value: "wallet" },
];

const orderStatus = [
  { label: "Pendiente", value: "pendiente" },
  { label: "Confirmado", value: "confirmado" },
  { label: "En preparación", value: "en-preparacion" },
  { label: "Listo", value: "listo" },
  { label: "Entregado", value: "entregado" },
  { label: "Cancelado", value: "cancelado" },
];

export default function OrderCreatePage() {
  return (
    <div className="dashboard-page-stack">
      <div>
        <Typography.Title level={2} style={{ marginBottom: 8, color: "#5b3327" }}>
          Registrar pedido
        </Typography.Title>
        <Typography.Paragraph style={{ marginBottom: 0, color: "#7b5a4e" }}>
          Estructura visual para capturar los datos del pedido sin integrar todavía la lógica del backend.
        </Typography.Paragraph>
      </div>

      <Form layout="vertical" className="order-form-shell">
        <Card className="order-card" title="Datos del cliente">
          <Row gutter={16}>
            <Col xs={24} md={12}>
              <Form.Item label="Nombre" name="customerName">
                <Input placeholder="Nombre del cliente" />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item label="Teléfono" name="customerPhone">
                <Input placeholder="Número de contacto" />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item label="Método de pago" name="paymentMethod">
                <Select options={paymentMethods} placeholder="Selecciona un método" />
              </Form.Item>
            </Col>
          </Row>
        </Card>

        <Card className="order-card" title="Entrega">
          <Row gutter={16}>
            <Col xs={24} md={12}>
              <Form.Item label="Dirección" name="deliveryAddress">
                <Input placeholder="Dirección de entrega" />
              </Form.Item>
            </Col>
            <Col xs={24} md={6}>
              <Form.Item label="Fecha" name="deliveryDate">
                <DatePicker style={{ width: "100%" }} />
              </Form.Item>
            </Col>
            <Col xs={24} md={6}>
              <Form.Item label="Hora" name="deliveryTime">
                <TimePicker style={{ width: "100%" }} format="HH:mm" />
              </Form.Item>
            </Col>
          </Row>
        </Card>

        <Card className="order-card" title="Producto">
          <Row gutter={16}>
            <Col xs={24} md={12}>
              <Form.Item label="Nombre" name="productName">
                <Input placeholder="Producto solicitado" />
              </Form.Item>
            </Col>
            <Col xs={24} md={6}>
              <Form.Item label="Cantidad" name="quantity">
                <InputNumber min={1} style={{ width: "100%" }} />
              </Form.Item>
            </Col>
            <Col xs={24} md={6}>
              <Form.Item label="Precio unitario" name="unitPrice">
                <InputNumber style={{ width: "100%" }} disabled placeholder="Automático" />
              </Form.Item>
            </Col>
          </Row>
        </Card>

        <Card className="order-card" title="Estado del pedido">
          <Row gutter={16}>
            <Col xs={24} md={12}>
              <Form.Item label="Estado" name="orderStatus">
                <Select options={orderStatus} placeholder="Selecciona un estado" />
              </Form.Item>
            </Col>
          </Row>
        </Card>
      </Form>
    </div>
  );
}