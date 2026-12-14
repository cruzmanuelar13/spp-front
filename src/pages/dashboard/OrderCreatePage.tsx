import { tr, RISK_LABEL, CHANNEL_LABEL, SEASON_LABEL } from "../../utils/i18n";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Card,
  Col,
  DatePicker,
  Form,
  Input,
  InputNumber,
  Row,
  Select,
  TimePicker,
  Typography,
  Button,
  message,
  Divider,
  AutoComplete,
  Modal,
  Progress,
  Tag,
} from "antd";
import dayjs from "dayjs";
import { useAuthStore } from "../../store/auth.store";
import type { Product } from "../../types/products";
import { productsService } from "../../services/products.service";
import type { Client } from "../../types/clients";
import { clientsService } from "../../services/clients.service";
import { CANALES, TEMPORADAS } from "../../types/sales";
import type { Canal, CreateSalePayload, Riesgo, Temporada } from "../../types/sales";
import { salesService } from "../../services/sales.service";

const paymentMethods = [
  { label: "Efectivo", value: "efectivo" },
  { label: "Tarjeta", value: "tarjeta" },
  { label: "Transferencia bancaria", value: "transferencia" },
];

const riesgoColor: Record<Riesgo, string> = { Alto: "red", Medio: "gold", Bajo: "green" };

const orderStatus = [
  { label: "Pendiente", value: "pendiente" },
  { label: "Confirmado", value: "confirmado" },
  { label: "En preparación", value: "en_preparacion" },
  { label: "Listo", value: "listo" },
  { label: "Entregado", value: "entregado" },
  { label: "Cancelado", value: "cancelado" },
];

interface OrderFormValues {
  clientName: string;
  clientPhone: string;
  paymentMethod: "efectivo" | "tarjeta" | "transferencia";
  deliveryAddress: string;
  deliveryDate: dayjs.Dayjs;
  deliveryTime: dayjs.Dayjs;
  status: string;
  canal: Canal;
  temporada?: Temporada;
  items: { product_id: number; quantity: number }[];
}

export default function OrderCreatePage() {
  const navigate = useNavigate();
  const [form] = Form.useForm<OrderFormValues>();
  const user = useAuthStore((state) => state.user);

  const [clientPhone, setClientPhone] = useState<string>("");
  const [selectedClientId, setSelectedClientId] = useState<number | undefined>(undefined);
  const [clients, setClients] = useState<Client[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loadingClients, setLoadingClients] = useState(false);
  const [loadingProducts, setLoadingProducts] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleClientSelect = (value: string, option: { key: string }) => {
    const client = clients.find((c) => c.id === Number(option.key));
    if (client) {
      setSelectedClientId(client.id);
      setClientPhone(client.phone);
      form.setFieldsValue({ clientPhone: client.phone });
    }
  };

  const handleClientNameChange = (value: string) => {
    const matchesExisting = clients.some((c) => c.name === value);
    if (!matchesExisting) {
      setSelectedClientId(undefined);
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      setLoadingClients(true);
      setLoadingProducts(true);
      try {
        const [clientsRes, productsRes] = await Promise.all([
          clientsService.all(1, 100),
          productsService.all(1, 100),
        ]);
        setClients(clientsRes.data.data);
        setProducts(productsRes.data.data);
      } catch (error) {
        message.error("Error al cargar los clientes o productos");
      } finally {
        setLoadingClients(false);
        setLoadingProducts(false);
      }
    };

    fetchData();
  }, []);

  const getProductPrice = (productId?: number) => {
    if (!productId) return 0;
    const product = products.find((p) => p.id === productId);
    return product ? Number(product.price) : 0;
  };

  const calculateTotal = () => {
    const items = form.getFieldValue("items") || [];
    return items.reduce((sum: number, item: any) => {
      if (!item?.product_id || !item?.quantity) return sum;
      return sum + getProductPrice(item.product_id) * item.quantity;
    }, 0);
  };

  const onFinish = async (values: OrderFormValues) => {
    if (!user?.id) {
      message.error("No se pudo identificar al usuario que registra el pedido");
      return;
    }

    const deliveryDateTime = values.deliveryDate
      .hour(values.deliveryTime.hour())
      .minute(values.deliveryTime.minute())
      .toISOString();

    const payload: CreateSalePayload = {
      user_id: user.id,
      ...(selectedClientId
        ? { client_id: selectedClientId }
        : { client_name: values.clientName, client_phone: values.clientPhone }),
      sale_date: deliveryDateTime,
      address_delivery: values.deliveryAddress,
      payment_method: values.paymentMethod,
      status: values.status as CreateSalePayload["status"],
      canal: values.canal,
      ...(values.temporada ? { temporada: values.temporada } : {}),
      items: values.items.map((item) => ({
        product_id: item.product_id,
        quantity: item.quantity,
      })),
    };

    setSubmitting(true);
    try {
      const { data: sale } = await salesService.create(payload);
      const prob = sale.prob_conversion;
      Modal.success({
        title: "Pedido registrado correctamente",
        okText: "Ver pedidos",
        onOk: () => navigate("/pedidos"),
        content:
          prob !== null && prob !== undefined && sale.riesgo ? (
            <div style={{ marginTop: 12 }}>
              <Typography.Text strong>Análisis del Agente Inteligente</Typography.Text>
              <div style={{ margin: "8px 0" }}>
                <Progress
                  percent={Math.round(prob * 100)}
                  strokeColor={sale.riesgo === "Alto" ? "#cf1322" : sale.riesgo === "Medio" ? "#d48806" : "#389e0d"}
                />
              </div>
              <Typography.Text>
                Probabilidad de que el pedido se convierta en venta.{" "}
                <Tag color={riesgoColor[sale.riesgo]}>{tr(RISK_LABEL, sale.riesgo)} risk</Tag>
              </Typography.Text>
              {sale.riesgo !== "Bajo" && (
                <Typography.Paragraph style={{ marginTop: 8, marginBottom: 0, color: "#7b5a4e" }}>
                  Conviene hacer seguimiento a este pedido para no perder la venta.
                </Typography.Paragraph>
              )}
            </div>
          ) : (
            <Typography.Paragraph style={{ marginTop: 12, marginBottom: 0, color: "#7b5a4e" }}>
              El Agente Inteligente no respondió, así que el pedido quedó sin evaluar. Puedes evaluarlo
              después desde el detalle del pedido.
            </Typography.Paragraph>
          ),
      });
    } catch (error: any) {
      const errorMessage =
        error?.response?.data?.message ?? "Error al registrar el pedido";
      message.error(
        Array.isArray(errorMessage) ? errorMessage.join(", ") : errorMessage
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="dashboard-page-stack">
      <div>
        <Typography.Title level={2} style={{ marginBottom: 8, color: "#5b3327" }}>
          Registrar pedido
        </Typography.Title>
        <Typography.Paragraph style={{ marginBottom: 0, color: "#7b5a4e" }}>
          Completa los datos del cliente, la entrega y los productos del pedido.
        </Typography.Paragraph>
      </div>

      <Form
        layout="vertical"
        form={form}
        className="order-form-shell"
        onFinish={onFinish}
        initialValues={{ status: "pendiente", canal: "WhatsApp", items: [{}] }}
      >
        <Card className="order-card" title="Cliente">
          <Row gutter={16}>
            <Col xs={24} md={12}>
              <Form.Item
                label="Nombre del cliente"
                name="clientName"
                rules={[{ required: true, message: "Ingresa el nombre del cliente" }]}
              >
                <AutoComplete
                  options={clients.map((c) => ({
                    key: String(c.id),
                    value: c.name,
                    label: `${c.name} — ${c.phone}`,
                  }))}
                  filterOption={(inputValue, option) =>
                    option!.value.toLowerCase().includes(inputValue.toLowerCase())
                  }
                  onSelect={handleClientSelect}
                  onChange={handleClientNameChange}
                  placeholder="Escribe o selecciona un cliente"
                />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item
                label="Teléfono"
                name="clientPhone"
                rules={[{ required: true, message: "Ingresa el teléfono del cliente" }]}
              >
                <Input placeholder="Número de contacto" />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item
                label="Método de pago"
                name="paymentMethod"
                rules={[{ required: true, message: "Selecciona un método de pago" }]}
              >
                <Select options={paymentMethods} placeholder="Selecciona un método" />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item
                label="Canal del pedido"
                name="canal"
                rules={[{ required: true, message: "Selecciona el canal por el que llegó el pedido" }]}
              >
                <Select options={CANALES.map((c) => ({ label: tr(CHANNEL_LABEL, c), value: c }))} />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item label="Temporada" name="temporada" extra="Si se deja vacío, se calcula a partir de la fecha de entrega.">
                <Select
                  allowClear
                  placeholder="Automática"
                  options={TEMPORADAS.map((t) => ({ label: tr(SEASON_LABEL, t), value: t }))}
                />
              </Form.Item>
            </Col>
          </Row>
        </Card>

        <Card className="order-card" title="Entrega">
          <Row gutter={16}>
            <Col xs={24} md={12}>
              <Form.Item
                label="Dirección"
                name="deliveryAddress"
                rules={[{ required: true, message: "La dirección es obligatoria" }]}
              >
                <Input placeholder="Dirección de entrega" />
              </Form.Item>
            </Col>
            <Col xs={24} md={6}>
              <Form.Item
                label="Fecha"
                name="deliveryDate"
                rules={[{ required: true, message: "Selecciona una fecha" }]}
              >
                <DatePicker style={{ width: "100%" }} />
              </Form.Item>
            </Col>
            <Col xs={24} md={6}>
              <Form.Item
                label="Hora"
                name="deliveryTime"
                rules={[{ required: true, message: "Selecciona una hora" }]}
              >
                <TimePicker style={{ width: "100%" }} format="HH:mm" />
              </Form.Item>
            </Col>
          </Row>
        </Card>

        <Card className="order-card" title="Productos">
          <Form.List name="items">
            {(fields, { add, remove }) => (
              <>
                {fields.map((field) => (
                  <Row gutter={16} key={field.key} align="middle">
                    <Col xs={24} md={10}>
                      <Form.Item
                        {...field}
                        label="Producto"
                        name={[field.name, "product_id"]}
                        rules={[{ required: true, message: "Selecciona un producto" }]}
                      >
                        <Select
                          showSearch
                          loading={loadingProducts}
                          placeholder="Selecciona un producto"
                          optionFilterProp="label"
                          options={products.map((p) => ({
                            value: p.id,
                            label: p.name,
                          }))}
                          onChange={() => form.setFieldsValue({})} // fuerza re-render para recalcular
                        />
                      </Form.Item>
                    </Col>
                    <Col xs={24} md={5}>
                      <Form.Item
                        {...field}
                        label="Cantidad"
                        name={[field.name, "quantity"]}
                        rules={[{ required: true, message: "Ingresa la cantidad" }]}
                      >
                        <InputNumber
                          min={1}
                          style={{ width: "100%" }}
                          onChange={() => form.setFieldsValue({})}
                        />
                      </Form.Item>
                    </Col>
                    <Col xs={24} md={5}>
                      <Form.Item shouldUpdate label="Precio unitario">
                        {() => {
                          const productId = form.getFieldValue([
                            "items",
                            field.name,
                            "product_id",
                          ]);
                          const price = getProductPrice(productId);
                          return (
                            <InputNumber
                              value={price}
                              disabled
                              style={{ width: "100%" }}
                              prefix="S/"
                            />
                          );
                        }}
                      </Form.Item>
                    </Col>
                    <Col xs={24} md={3}>
                      <Button
                        danger
                        type="text"
                        onClick={() => remove(field.name)}
                        disabled={fields.length === 1}
                      >
                        Quitar
                      </Button>
                    </Col>
                  </Row>
                ))}
                <Button type="dashed" onClick={() => add()} block>
                  + Agregar producto
                </Button>
              </>
            )}
          </Form.List>

          <Divider />

          <Form.Item shouldUpdate>
            {() => (
              <Typography.Title level={4} style={{ textAlign: "right", margin: 0 }}>
                Total: S/ {calculateTotal().toFixed(2)}
              </Typography.Title>
            )}
          </Form.Item>
        </Card>

        <Card className="order-card" title="Estado del pedido">
          <Row gutter={16}>
            <Col xs={24} md={12}>
              <Form.Item
                label="Estado"
                name="status"
                rules={[{ required: true, message: "Selecciona un estado" }]}
              >
                <Select options={orderStatus} placeholder="Selecciona un estado" />
              </Form.Item>
            </Col>
          </Row>
        </Card>

        <Form.Item>
          <Button type="primary" htmlType="submit" loading={submitting} size="large">
            Registrar pedido
          </Button>
        </Form.Item>
      </Form>
    </div>
  );
}