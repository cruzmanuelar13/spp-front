import { tr, RISK_LABEL, CHANNEL_LABEL, SEASON_LABEL, PAYMENT_LABEL, REASON_LABEL } from "../../utils/i18n";
import {
  Alert,
  Button,
  Card,
  Descriptions,
  Divider,
  Input,
  Modal,
  Progress,
  Rate,
  Select,
  Space,
  Table,
  Tag,
  Typography,
  message,
} from "antd";
import type { ColumnsType } from "antd/es/table";
import { useEffect, useState } from "react";
import { Bot, CheckCircle2, XCircle } from "lucide-react";
import type { MotivoSugerido, Resultado, Riesgo, Sale, SaleDetail, SaleStatus } from "../../types/sales";
import { MOTIVOS } from "../../types/sales";
import { salesService } from "../../services/sales.service";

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

const riesgoColor: Record<Riesgo, string> = { Alto: "red", Medio: "gold", Bajo: "green" };
const riesgoStroke: Record<Riesgo, string> = { Alto: "#cf1322", Medio: "#d48806", Bajo: "#389e0d" };

const resultadoTag = (r: Resultado | null) =>
  r === "ganado" ? <Tag color="green">Ganado</Tag> : r === "perdido" ? <Tag color="red">Perdido</Tag> : <Tag>Abierto</Tag>;

const apiError = (error: any, fallback: string) => {
  const m = error?.response?.data?.message ?? fallback;
  return Array.isArray(m) ? m.join(", ") : m;
};

export default function OrdersPage() {
  const [sales, setSales] = useState<Sale[]>([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [total, setTotal] = useState(0);
  const [filtroRiesgo, setFiltroRiesgo] = useState<Riesgo | undefined>(undefined);
  const [filtroResultado, setFiltroResultado] = useState<Resultado | "abierto" | undefined>(undefined);

  const [modalOpen, setModalOpen] = useState(false);
  const [selectedSale, setSelectedSale] = useState<SaleDetail | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState<SaleStatus | undefined>(undefined);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  // Agente Inteligente: cierre del pedido y encuesta
  const [evaluating, setEvaluating] = useState(false);
  const [closingLost, setClosingLost] = useState(false);
  const [sugerido, setSugerido] = useState<MotivoSugerido | null>(null);
  const [loadingSugerido, setLoadingSugerido] = useState(false);
  const [motivoReal, setMotivoReal] = useState<string | undefined>(undefined);
  const [saving, setSaving] = useState(false);
  const [score, setScore] = useState(0);
  const [comentario, setComentario] = useState("");

  const fetchSales = async (currentPage: number, currentLimit: number) => {
    setLoading(true);
    try {
      const response = await salesService.all(currentPage, currentLimit, {
        riesgo: filtroRiesgo,
        resultado: filtroResultado,
      });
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, limit, filtroRiesgo, filtroResultado]);

  const cargarDetalle = async (saleId: number) => {
    const response = await salesService.getOne(saleId);
    setSelectedSale(response.data);
    setSelectedStatus(response.data.status);
    return response.data;
  };

  const openOrderDetail = async (saleId: number) => {
    setModalOpen(true);
    setLoadingDetail(true);
    setClosingLost(false);
    setSugerido(null);
    setMotivoReal(undefined);
    setScore(0);
    setComentario("");
    try {
      await cargarDetalle(saleId);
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
      fetchSales(page, limit);
    } catch (error: any) {
      message.error(apiError(error, "Error al actualizar el estado"));
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleEvaluar = async () => {
    if (!selectedSale) return;
    setEvaluating(true);
    try {
      const res = await salesService.evaluar(selectedSale.id);
      if (!res.data) {
        message.warning("El Agente Inteligente no está disponible en este momento");
      } else {
        await cargarDetalle(selectedSale.id);
        fetchSales(page, limit);
      }
    } catch (error: any) {
      message.error(apiError(error, "No se pudo evaluar el pedido"));
    } finally {
      setEvaluating(false);
    }
  };

  const handleGanado = async () => {
    if (!selectedSale) return;
    setSaving(true);
    try {
      await salesService.cerrar(selectedSale.id, "ganado");
      message.success("Pedido cerrado como ganado");
      await cargarDetalle(selectedSale.id);
      fetchSales(page, limit);
    } catch (error: any) {
      message.error(apiError(error, "No se pudo cerrar el pedido"));
    } finally {
      setSaving(false);
    }
  };

  const iniciarPerdido = async () => {
    if (!selectedSale) return;
    setClosingLost(true);
    setLoadingSugerido(true);
    setSugerido(null);
    setMotivoReal(undefined);
    try {
      const res = await salesService.motivoSugerido(selectedSale.id);
      setSugerido(res.data);
    } catch {
      // Sin Agente igual se puede registrar el motivo manualmente
      setSugerido(null);
    } finally {
      setLoadingSugerido(false);
    }
  };

  const handlePerdido = async () => {
    if (!selectedSale || !motivoReal) {
      message.warning("Selecciona el motivo real por el que no se concretó la venta");
      return;
    }
    setSaving(true);
    try {
      await salesService.cerrar(selectedSale.id, "perdido", motivoReal);
      message.success("Pedido cerrado como perdido");
      setClosingLost(false);
      await cargarDetalle(selectedSale.id);
      fetchSales(page, limit);
    } catch (error: any) {
      message.error(apiError(error, "No se pudo cerrar el pedido"));
    } finally {
      setSaving(false);
    }
  };

  const handleEncuesta = async () => {
    if (!selectedSale || score < 1) {
      message.warning("Selecciona un puntaje del 1 al 5");
      return;
    }
    setSaving(true);
    try {
      await salesService.encuesta(selectedSale.id, score, comentario.trim() || undefined);
      message.success("Encuesta registrada");
      await cargarDetalle(selectedSale.id);
    } catch (error: any) {
      message.error(apiError(error, "No se pudo guardar la encuesta"));
    } finally {
      setSaving(false);
    }
  };

  const columns: ColumnsType<Sale> = [
    { title: "ID", dataIndex: "id", key: "id", width: 70 },
    {
      title: "Cliente",
      key: "customer",
      render: (_, record) => record.client?.name ?? "—",
    },
    { title: "Canal", dataIndex: "canal", key: "canal", render: (v: string) => tr(CHANNEL_LABEL, v) },
    {
      title: "Total",
      dataIndex: "total",
      key: "total",
      render: (value: number) => `S/ ${Number(value).toFixed(2)}`,
    },
    {
      title: "Probabilidad de conversión",
      dataIndex: "prob_conversion",
      key: "prob_conversion",
      width: 190,
      render: (value: number | null, record) =>
        value === null || value === undefined ? (
          <span style={{ color: "#a9856f" }}>Sin evaluar</span>
        ) : (
          <Progress
            percent={Math.round(value * 100)}
            size="small"
            strokeColor={record.riesgo ? riesgoStroke[record.riesgo] : undefined}
          />
        ),
    },
    {
      title: "Riesgo",
      dataIndex: "riesgo",
      key: "riesgo",
      render: (value: Riesgo | null) => (value ? <Tag color={riesgoColor[value]}>{tr(RISK_LABEL, value)}</Tag> : "—"),
    },
    {
      title: "Resultado",
      dataIndex: "resultado",
      key: "resultado",
      render: (value: Resultado | null) => resultadoTag(value),
    },
    {
      title: "Estado",
      dataIndex: "status",
      key: "status",
      render: (value: SaleStatus) => <Tag color={statusColors[value]}>{statusLabels[value]}</Tag>,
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

  const s = selectedSale;

  return (
    <div className="dashboard-page-stack">
      <Space align="center" style={{ justifyContent: "space-between", width: "100%", flexWrap: "wrap" }}>
        <div>
          <Typography.Title level={2} style={{ marginBottom: 8, color: "#5b3327" }}>
            Pedidos
          </Typography.Title>
          <Typography.Paragraph style={{ marginBottom: 0, color: "#7b5a4e" }}>
            El Agente Inteligente estima la probabilidad de que cada pedido se convierta en venta.
          </Typography.Paragraph>
        </div>
        <Space wrap>
          <Select
            allowClear
            placeholder="Riesgo"
            value={filtroRiesgo}
            style={{ width: 140 }}
            onChange={(v) => {
              setPage(1);
              setFiltroRiesgo(v);
            }}
            options={[
              { value: "Alto", label: "Riesgo alto" },
              { value: "Medio", label: "Riesgo medio" },
              { value: "Bajo", label: "Riesgo bajo" },
            ]}
          />
          <Select
            allowClear
            placeholder="Resultado"
            value={filtroResultado}
            style={{ width: 140 }}
            onChange={(v) => {
              setPage(1);
              setFiltroResultado(v);
            }}
            options={[
              { value: "abierto", label: "Abierto" },
              { value: "ganado", label: "Ganado" },
              { value: "perdido", label: "Perdido" },
            ]}
          />
        </Space>
      </Space>

      <Table
        columns={columns}
        dataSource={sales}
        rowKey="id"
        loading={loading}
        scroll={{ x: "max-content" }}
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
        title={`Detalle del pedido #${s?.id ?? ""}`}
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
            disabled={selectedStatus === s?.status}
            onClick={handleUpdateStatus}
          >
            Guardar estado
          </Button>,
        ]}
        loading={loadingDetail}
        width={760}
      >
        {s && (
          <>
            <Descriptions column={2} bordered size="small" className="mb-4">
              <Descriptions.Item label="Cliente" span={2}>
                {s.client.name}
              </Descriptions.Item>
              <Descriptions.Item label="Teléfono">{s.client.phone}</Descriptions.Item>
              <Descriptions.Item label="Método de pago">{tr(PAYMENT_LABEL, s.payment_method)}</Descriptions.Item>
              <Descriptions.Item label="Canal">{tr(CHANNEL_LABEL, s.canal)}</Descriptions.Item>
              <Descriptions.Item label="Temporada">{tr(SEASON_LABEL, s.temporada)}</Descriptions.Item>
              <Descriptions.Item label="Dirección de entrega" span={2}>
                {s.address_delivery}
              </Descriptions.Item>
              <Descriptions.Item label="Fecha de entrega">
                {new Date(s.sale_date).toLocaleString("es-PE")}
              </Descriptions.Item>
              <Descriptions.Item label="Total">S/ {Number(s.total).toFixed(2)}</Descriptions.Item>
            </Descriptions>

            <Typography.Title level={5} className="mt-4">
              Productos
            </Typography.Title>
            <Table
              dataSource={s.sale_details}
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

            <Divider />

            <Card
              size="small"
              title={
                <Space>
                  <Bot size={16} />
                  Agente Inteligente
                </Space>
              }
              style={{ background: "#fbf7f3", borderColor: "#e8d9cd" }}
            >
              {s.prob_conversion !== null && s.riesgo ? (
                <Space direction="vertical" style={{ width: "100%" }}>
                  <Typography.Text>Probabilidad de conversión en venta</Typography.Text>
                  <Progress
                    percent={Math.round(s.prob_conversion * 100)}
                    strokeColor={riesgoStroke[s.riesgo]}
                  />
                  <span>
                    Nivel de riesgo: <Tag color={riesgoColor[s.riesgo]}>{tr(RISK_LABEL, s.riesgo)}</Tag>
                  </span>
                </Space>
              ) : (
                <Space>
                  <Typography.Text type="secondary">Este pedido aún no ha sido evaluado.</Typography.Text>
                  <Button size="small" loading={evaluating} onClick={handleEvaluar}>
                    Evaluar con el Agente
                  </Button>
                </Space>
              )}

              {s.resultado === "perdido" && (
                <div style={{ marginTop: 12 }}>
                  <Typography.Text>
                    Motivo real: <Tag color="red">{tr(REASON_LABEL, s.motivo_perdido)}</Tag>
                  </Typography.Text>
                  {s.motivo_estimado && (
                    <Typography.Text style={{ marginLeft: 8 }}>
                      Motivo estimado por el Agente: <Tag>{tr(REASON_LABEL, s.motivo_estimado)}</Tag>
                      {s.motivo_estimado === s.motivo_perdido ? (
                        <Tag color="green">Coincide</Tag>
                      ) : (
                        <Tag color="orange">No coincide</Tag>
                      )}
                    </Typography.Text>
                  )}
                </div>
              )}
            </Card>

            {!s.resultado && (
              <Card size="small" title="Cerrar pedido" style={{ marginTop: 16, borderColor: "#e8d9cd" }}>
                {!closingLost ? (
                  <Space wrap>
                    <Button type="primary" icon={<CheckCircle2 size={16} />} loading={saving} onClick={handleGanado}>
                      Marcar como ganado
                    </Button>
                    <Button danger icon={<XCircle size={16} />} onClick={iniciarPerdido}>
                      Marcar como perdido
                    </Button>
                  </Space>
                ) : (
                  <Space direction="vertical" style={{ width: "100%" }}>
                    {loadingSugerido && <Typography.Text type="secondary">Consultando al Agente...</Typography.Text>}
                    {sugerido && (
                      <Alert
                        type="info"
                        showIcon
                        message={`El Agente estima que el motivo más probable es: ${tr(REASON_LABEL, sugerido.motivo_probable)}`}
                        description={
                          <Space wrap>
                            {sugerido.alternativas.map((a) => (
                              <Tag
                                key={a.motivo}
                                style={{ cursor: "pointer" }}
                                onClick={() => setMotivoReal(a.motivo)}
                              >
                                {tr(REASON_LABEL, a.motivo)} · {Math.round(a.probabilidad * 100)}%
                              </Tag>
                            ))}
                          </Space>
                        }
                      />
                    )}
                    <Typography.Text strong>Motivo real por el que no se concretó la venta:</Typography.Text>
                    <Select
                      value={motivoReal}
                      onChange={setMotivoReal}
                      placeholder="Selecciona el motivo"
                      options={MOTIVOS.map((m) => ({ value: m, label: tr(REASON_LABEL, m) }))}
                      style={{ width: "100%" }}
                    />
                    <Space>
                      <Button danger type="primary" loading={saving} onClick={handlePerdido}>
                        Confirmar pedido perdido
                      </Button>
                      <Button onClick={() => setClosingLost(false)}>Cancelar</Button>
                    </Space>
                  </Space>
                )}
              </Card>
            )}

            {s.resultado === "ganado" && (
              <Card size="small" title="Satisfacción del cliente" style={{ marginTop: 16, borderColor: "#e8d9cd" }}>
                {s.survey ? (
                  <Space direction="vertical">
                    <Rate disabled value={s.survey.score} />
                    <Typography.Text type="secondary">
                      {s.survey.comment || "Encuesta registrada"} ({s.survey.score} de 5)
                    </Typography.Text>
                  </Space>
                ) : (
                  <Space direction="vertical" style={{ width: "100%" }}>
                    <Typography.Text>La atención recibida fue satisfactoria (1 = totalmente en desacuerdo, 5 = totalmente de acuerdo)</Typography.Text>
                    <Rate value={score} onChange={setScore} />
                    <Input.TextArea
                      rows={2}
                      maxLength={190}
                      placeholder="Comentario (opcional)"
                      value={comentario}
                      onChange={(e) => setComentario(e.target.value)}
                    />
                    <Button type="primary" loading={saving} onClick={handleEncuesta}>
                      Guardar encuesta
                    </Button>
                  </Space>
                )}
              </Card>
            )}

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
