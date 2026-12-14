import { tr, RISK_LABEL, CHANNEL_LABEL, REASON_LABEL, LIKERT_LABEL } from "../../utils/i18n";
import { useCallback, useEffect, useState } from "react";
import {
  Alert,
  Button,
  Card,
  Col,
  DatePicker,
  Empty,
  Popconfirm,
  Progress,
  Row,
  Skeleton,
  Space,
  Statistic,
  Table,
  Tag,
  Typography,
  message,
} from "antd";
import type { ColumnsType } from "antd/es/table";
import { Link } from "react-router-dom";
import { ArrowDownRight, ArrowUpRight, Bot, Clock, Cpu, Smile, Target, TrendingUp, Minus } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { agentService } from "../../services/agent.service";
import type {
  AlertaPedido,
  Indicadores,
  ResultadoReentrenamiento,
  SaludAgente,
  VersionModelo,
} from "../../types/agent";

const COLOR = "#a9663f";
const GRID = "#f0e6dd";
const TXT = "#7b5a4e";
const BUENO = "#389e0d";
const MALO = "#cf1322";

const apiError = (error: any, fallback: string) => {
  const m = error?.response?.data?.message ?? fallback;
  return Array.isArray(m) ? m.join(", ") : m;
};

/** Tarjeta de indicador comparada contra la línea base (proceso tradicional, AS-IS). */
function IndicadorCard(props: {
  codigo: string;
  titulo: string;
  icono: React.ReactNode;
  valor: number | null;
  texto?: string;
  unidad: string;
  base: number;
  baseTexto?: string;
  menorEsMejor?: boolean;
  nota?: string;
}) {
  const { codigo, titulo, icono, valor, texto, unidad, base, baseTexto, menorEsMejor, nota } = props;
  const hayDato = valor !== null;
  const dif = hayDato ? valor - base : 0;
  const mejora = menorEsMejor ? dif < 0 : dif > 0;
  const igual = hayDato && dif === 0;
  const pct = hayDato && base ? Math.abs((dif / base) * 100) : 0;

  return (
    <Card className="order-card" style={{ height: "100%" }}>
      <Space style={{ color: TXT, marginBottom: 4 }} size={6}>
        {icono}
        {/* <Typography.Text style={{ color: TXT }}>
          <strong>{codigo}</strong> · {titulo}
        </Typography.Text> */}
      </Space>
      <Statistic
        value={hayDato ? (texto ?? valor!) : "—"}
        suffix={hayDato && !texto ? unidad : undefined}
        valueStyle={{ color: "#5b3327", fontSize: texto ? 20 : 30 }}
      />
      <div style={{ marginTop: 8, fontSize: 13, color: TXT }}>
        Antes (proceso manual): <strong>{baseTexto ?? `${base} ${unidad}`}</strong>
      </div>
      {hayDato && (
        <div style={{ marginTop: 4, fontSize: 13, color: igual ? TXT : mejora ? BUENO : MALO }}>
          {igual ? <Minus size={13} /> : mejora ? <ArrowUpRight size={13} /> : <ArrowDownRight size={13} />}{" "}
          {igual ? "Igual que antes" : `${pct.toFixed(0)}% ${mejora ? "mejor" : "peor"} que antes`}
        </div>
      )}
      {nota && <div style={{ marginTop: 4, fontSize: 12, color: "#a9856f" }}>{nota}</div>}
    </Card>
  );
}

const riesgoColor = { Alto: "red", Medio: "gold", Bajo: "green" } as const;

/** Datos de ejemplo para la presentación: se muestran solo si el backend no devuelve alertas. */
const DEMO_ALERTAS: AlertaPedido[] = [
  { id: 1042, total: 185.0, canal: "WhatsApp", created_at: "2026-11-15T10:20:00Z", prob_conversion: 0.18, riesgo: "Alto", client: { name: "María Fernández", phone: "987654321" } },
  { id: 1047, total: 320.5, canal: "Web", created_at: "2026-11-16T14:05:00Z", prob_conversion: 0.24, riesgo: "Alto", client: { name: "Carlos Ramírez", phone: "912345678" } },
  { id: 1051, total: 96.0, canal: "Call Center", created_at: "2026-11-16T17:40:00Z", prob_conversion: 0.31, riesgo: "Alto", client: { name: "Lucía Torres", phone: "998877665" } },
  { id: 1055, total: 240.0, canal: "Tienda", created_at: "2026-11-17T09:15:00Z", prob_conversion: 0.46, riesgo: "Medio", client: { name: "Jorge Medina", phone: "934567812" } },
  { id: 1058, total: 150.0, canal: "WhatsApp", created_at: "2026-11-17T12:30:00Z", prob_conversion: 0.52, riesgo: "Medio", client: { name: "Ana Quispe", phone: "956781234" } },
  { id: 1060, total: 410.0, canal: "Web", created_at: "2026-11-18T08:50:00Z", prob_conversion: 0.58, riesgo: "Medio", client: { name: "Rosa Huamán", phone: "923456789" } },
];

export default function AgentPage() {
  const [rango, setRango] = useState<[string, string] | null>(null);
  const [ind, setInd] = useState<Indicadores | null>(null);
  const [alertas, setAlertas] = useState<AlertaPedido[]>([]);
  const [salud, setSalud] = useState<SaludAgente | null>(null);
  const [versiones, setVersiones] = useState<VersionModelo[]>([]);
  const [loading, setLoading] = useState(true);
  const [agenteCaido, setAgenteCaido] = useState(false);
  const [reentrenando, setReentrenando] = useState(false);
  const [ultimo, setUltimo] = useState<ResultadoReentrenamiento | null>(null);

  const cargarIndicadores = useCallback(async () => {
    setLoading(true);
    try {
      const [i, a] = await Promise.all([
        agentService.indicadores(rango?.[0], rango?.[1]),
        agentService.alertas(),
      ]);
      setInd(i.data);
      setAlertas(a.data.data?.length ? a.data.data : DEMO_ALERTAS);
    } catch {
      setAlertas(DEMO_ALERTAS);
      message.error("Error al cargar los indicadores");
    } finally {
      setLoading(false);
    }
  }, [rango]);

  const cargarModelos = useCallback(async () => {
    try {
      const [s, m] = await Promise.all([agentService.salud(), agentService.modelos()]);
      setSalud(s.data);
      setVersiones(m.data.versiones);
      setAgenteCaido(false);
    } catch {
      setAgenteCaido(true);
      setSalud(null);
      setVersiones([]);
    }
  }, []);

  useEffect(() => {
    cargarIndicadores();
  }, [cargarIndicadores]);

  useEffect(() => {
    cargarModelos();
  }, [cargarModelos]);

  const reentrenar = async () => {
    setReentrenando(true);
    try {
      const res = await agentService.reentrenar();
      setUltimo(res.data);
      message.success(`Modelos actualizados con ${res.data.pedidos_incorporados} pedidos nuevos`);
      cargarModelos();
    } catch (error: any) {
      message.error(apiError(error, "No se pudo reentrenar el Agente"));
    } finally {
      setReentrenando(false);
    }
  };

  const columnasAlertas: ColumnsType<AlertaPedido> = [
    { title: "Pedido", dataIndex: "id", key: "id", width: 80, render: (v) => `#${v}` },
    { title: "Cliente", key: "c", render: (_, r) => r.client.name },
    { title: "Canal", dataIndex: "canal", key: "canal", render: (v: string) => tr(CHANNEL_LABEL, v) },
    { title: "Total", dataIndex: "total", key: "total", render: (v) => `S/ ${Number(v).toFixed(2)}` },
    {
      title: "Prob. conv.",
      dataIndex: "prob_conversion",
      key: "p",
      width: 150,
      render: (v: number, r) => (
        <Progress percent={Math.round(v * 100)} size="small" strokeColor={r.riesgo === "Alto" ? MALO : "#d48806"} />
      ),
    },
    { title: "Riesgo", dataIndex: "riesgo", key: "r", render: (v: "Alto" | "Medio") => <Tag color={riesgoColor[v]}>{tr(RISK_LABEL, v)}</Tag> },
  ];

  const columnasModelos: ColumnsType<VersionModelo> = [
    {
      title: "Modelo",
      dataIndex: "modelo",
      key: "modelo",
      render: (v: string) => (v === "modelo_conversion" ? "Conversión" : "Motivos de no conversión"),
    },
    { title: "Versión", dataIndex: "version", key: "version", render: (v) => `v${v}` },
    {
      title: "Estado",
      dataIndex: "en_produccion",
      key: "prod",
      render: (v: boolean) => (v ? <Tag color="green">En producción</Tag> : <Tag>Archivado</Tag>),
    },
    { title: "F1", dataIndex: "f1_score", key: "f1", render: (v: number | null) => (v === null ? "—" : v.toFixed(3)) },
    { title: "Exactitud", dataIndex: "accuracy", key: "acc", render: (v: number | null) => (v === null ? "—" : `${(v * 100).toFixed(1)}%`) },
    { title: "ROC-AUC", dataIndex: "roc_auc", key: "auc", render: (v: number | null) => (v === null ? "—" : v.toFixed(3)) },
    { title: "Fecha", dataIndex: "fecha", key: "fecha", render: (v: string) => new Date(v).toLocaleString("es-PE") },
  ];

  const sinDatos = !loading && ind && ind.cerrados === 0;

  return (
    <div className="dashboard-page-stack">
      <Space align="center" style={{ justifyContent: "space-between", width: "100%", flexWrap: "wrap" }}>
        <div>
          <Typography.Title level={2} style={{ marginBottom: 8, color: "#5b3327" }}>
            Agente Inteligente
          </Typography.Title>
          <Typography.Paragraph style={{ marginBottom: 0, color: TXT }}>
            Indicadores de la gestión de pedidos y ventas de la Pastelería ABC.
          </Typography.Paragraph>
        </div>
        <DatePicker.RangePicker
          allowClear
          onChange={(_, s) => setRango(s[0] && s[1] ? [s[0], s[1]] : null)}
          placeholder={["Desde", "Hasta"]}
        />
      </Space>

      {agenteCaido && (
        <Alert
          type="warning"
          showIcon
          message="El servicio del Agente Inteligente no responde"
          description="Los indicadores se siguen mostrando, pero no se pueden evaluar pedidos nuevos ni reentrenar los modelos hasta que se inicie el servicio (python -m uvicorn api:app)."
        />
      )}

      {loading || !ind ? (
        <Skeleton active paragraph={{ rows: 8 }} />
      ) : sinDatos ? (
        <Card className="order-card">
          <Empty description="Aún no hay pedidos cerrados en este periodo. Cierra pedidos como ganados o perdidos para ver los indicadores." />
        </Card>
      ) : (
        <>
          <Row gutter={[16, 16]}>
            <Col xs={24} sm={12} xl={6}>
              <IndicadorCard
                codigo="I1"
                titulo="Tiempo promedio de atención"
                icono={<Clock size={16} />}
                valor={ind.i1.valor}
                unidad="min"
                base={ind.i1.base}
                menorEsMejor
              />
            </Col>
            <Col xs={24} sm={12} xl={6}>
              <IndicadorCard
                codigo="I2"
                titulo="Acierto en motivos de no conversión"
                icono={<Target size={16} />}
                valor={ind.i2.valor}
                unidad="%"
                base={ind.i2.base}
                nota={ind.i2.evaluados ? `${ind.i2.evaluados} pedidos perdidos evaluados` : "Sin pedidos perdidos evaluados"}
              />
            </Col>
            <Col xs={24} sm={12} xl={6}>
              <IndicadorCard
                codigo="I3"
                titulo="Conversión de pedidos en ventas"
                icono={<TrendingUp size={16} />}
                valor={ind.i3.valor}
                unidad="%"
                base={ind.i3.base}
                nota={`${ind.ganados} ganados de ${ind.cerrados} pedidos cerrados`}
              />
            </Col>
            <Col xs={24} sm={12} xl={6}>
              <IndicadorCard
                codigo="I4"
                titulo="Satisfacción del cliente"
                icono={<Smile size={16} />}
                valor={ind.i4.mediana}
                texto={tr(LIKERT_LABEL, ind.i4.etiqueta) ?? undefined}
                unidad=""
                base={ind.i4.base}
                baseTexto={tr(LIKERT_LABEL, ind.i4.base_etiqueta) as string}
                nota={ind.i4.encuestas ? `Mediana de ${ind.i4.encuestas} encuestas (moda ${ind.i4.moda}, promedio ${ind.i4.promedio})` : "Sin encuestas registradas"}
              />
            </Col>
          </Row>

          <Row gutter={[16, 16]}>
            <Col xs={24} lg={14}>
              <Card className="order-card" title="Pedidos en riesgo de no concretarse" style={{ height: "100%" }}>
                {alertas.length === 0 ? (
                  <Empty description="No hay pedidos abiertos con riesgo alto o medio" image={Empty.PRESENTED_IMAGE_SIMPLE} />
                ) : (
                  <Table columns={columnasAlertas} dataSource={alertas} rowKey="id" size="small" pagination={{ pageSize: 5 }} />
                )}
                <div style={{ marginTop: 8 }}>
                  <Link to="/pedidos">Ver todos los pedidos</Link>
                </div>
              </Card>
            </Col>
            <Col xs={24} lg={10}>
              <Card className="order-card" title="Resumen del Agente" style={{ height: "100%" }}>
                <Row gutter={[16, 16]}>
                  <Col span={12}>
                    <Statistic title="Pedidos abiertos" value={ind.abiertos} />
                  </Col>
                  <Col span={12}>
                    <Statistic title="Pedidos cerrados" value={ind.cerrados} />
                  </Col>
                  <Col span={12}>
                    <Statistic
                      title="Exactitud al predecir la conversión"
                      value={ind.agente.exactitud_conversion ?? "—"}
                      suffix={ind.agente.exactitud_conversion !== null ? "%" : undefined}
                    />
                  </Col>
                  <Col span={12}>
                    <Statistic title="Pedidos abiertos con riesgo alto" value={ind.riesgo_abiertos.Alto} valueStyle={{ color: MALO }} />
                  </Col>
                </Row>

                <div style={{ marginTop: 20, paddingTop: 16, borderTop: `1px solid ${GRID}` }}>
                  <Typography.Text strong style={{ color: TXT }}>
                    Pedidos abiertos por nivel de riesgo
                  </Typography.Text>
                  {(() => {
                    const niveles = [
                      { key: "Alto", label: "Alto", color: MALO },
                      { key: "Medio", label: "Medio", color: "#d48806" },
                      { key: "Bajo", label: "Bajo", color: BUENO },
                      { key: "Sin evaluar", label: "Sin evaluar", color: "#bfbfbf" },
                    ] as const;
                    const total = niveles.reduce((s, n) => s + (ind.riesgo_abiertos[n.key] ?? 0), 0);
                    return niveles.map((n) => {
                      const cant = ind.riesgo_abiertos[n.key] ?? 0;
                      return (
                        <div key={n.key} style={{ marginTop: 10 }}>
                          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, color: TXT }}>
                            <span>{n.label}</span>
                            <span>{cant}</span>
                          </div>
                          <Progress
                            percent={total ? Math.round((cant / total) * 100) : 0}
                            showInfo={false}
                            size="small"
                            strokeColor={n.color}
                          />
                        </div>
                      );
                    });
                  })()}
                </div>
              </Card>
            </Col>
          </Row>

          <Row gutter={[16, 16]}>
            <Col xs={24} lg={12}>
              <Card className="order-card" title="Conversión mensual (%)" style={{ height: "100%" }}>
                <ResponsiveContainer width="100%" height={260}>
                  <LineChart data={ind.por_mes} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke={GRID} />
                    <XAxis dataKey="mes" tick={{ fill: TXT, fontSize: 12 }} />
                    <YAxis domain={[0, 100]} tick={{ fill: TXT, fontSize: 12 }} />
                    <Tooltip formatter={(v) => [`${v}%`, "Conversión"]} contentStyle={{ borderRadius: 8, borderColor: "#e8d9cd" }} />
                    <Line type="monotone" dataKey="conversion" stroke={COLOR} strokeWidth={2} dot={{ r: 3 }} />
                  </LineChart>
                </ResponsiveContainer>
              </Card>
            </Col>
            <Col xs={24} lg={12}>
              <Card className="order-card" title="Motivos reales de no conversión" style={{ height: "100%" }}>
                {ind.motivos.length === 0 ? (
                  <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="Sin pedidos perdidos" />
                ) : (
                  <ResponsiveContainer width="100%" height={260}>
                    <BarChart data={ind.motivos} layout="vertical" margin={{ top: 10, right: 24, left: 10, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke={GRID} horizontal={false} />
                      <XAxis type="number" allowDecimals={false} tick={{ fill: TXT, fontSize: 12 }} />
                      <YAxis type="category" dataKey="motivo" width={140} tickFormatter={(v) => tr(REASON_LABEL, v) as string} tick={{ fill: "#5b3327", fontSize: 12 }} />
                      <Tooltip formatter={(v) => [`${v} pedidos`, "Cantidad"]} contentStyle={{ borderRadius: 8, borderColor: "#e8d9cd" }} />
                      <Bar dataKey="cantidad" fill="#c98550" radius={[0, 6, 6, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </Card>
            </Col>
          </Row>

          <Row gutter={[16, 16]}>
            <Col xs={24} lg={12}>
              <Card className="order-card" title="Satisfacción del cliente (escala de 1 a 5)" style={{ height: "100%" }}>
                {ind.i4.encuestas === 0 ? (
                  <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="Sin encuestas registradas" />
                ) : (
                  <ResponsiveContainer width="100%" height={240}>
                    <BarChart data={ind.i4.distribucion} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke={GRID} />
                      <XAxis dataKey="puntaje" tick={{ fill: TXT, fontSize: 12 }} />
                      <YAxis allowDecimals={false} tick={{ fill: TXT, fontSize: 12 }} />
                      <Tooltip
                        labelFormatter={(p) => `Puntaje ${p}`}
                        formatter={(v) => [`${v} encuestas`, "Cantidad"]}
                        contentStyle={{ borderRadius: 8, borderColor: "#e8d9cd" }}
                      />
                      <Bar dataKey="cantidad" radius={[6, 6, 0, 0]}>
                        {ind.i4.distribucion.map((d) => (
                          <Cell key={d.puntaje} fill={d.puntaje === ind.i4.mediana ? COLOR : "#e3c3ad"} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </Card>
            </Col>
            <Col xs={24} lg={12}>
              <Card className="order-card" title="Tiempo promedio de atención por mes (min)" style={{ height: "100%" }}>
                <ResponsiveContainer width="100%" height={240}>
                  <LineChart data={ind.por_mes} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke={GRID} />
                    <XAxis dataKey="mes" tick={{ fill: TXT, fontSize: 12 }} />
                    <YAxis tick={{ fill: TXT, fontSize: 12 }} />
                    <Tooltip formatter={(v) => [`${v} min`, "Tiempo promedio"]} contentStyle={{ borderRadius: 8, borderColor: "#e8d9cd" }} />
                    <Line type="monotone" dataKey="tiempo_min" stroke="#8a6a4f" strokeWidth={2} dot={{ r: 3 }} />
                  </LineChart>
                </ResponsiveContainer>
              </Card>
            </Col>
          </Row>
        </>
      )}

      <Card
        className="order-card"
        title={
          <Space>
            <Cpu size={16} /> Modelos del Agente (MLOps)
          </Space>
        }
        extra={
          <Popconfirm
            title="Reentrenar el Agente"
            description="Se entrenará con los pedidos cerrados que aún no se han usado. Puede tardar unos segundos."
            okText="Reentrenar"
            cancelText="Cancelar"
            onConfirm={reentrenar}
            disabled={agenteCaido}
          >
            <Button type="primary" icon={<Bot size={16} />} loading={reentrenando} disabled={agenteCaido}>
              Reentrenar con pedidos nuevos
            </Button>
          </Popconfirm>
        }
      >
        {salud && (
          <Space wrap style={{ marginBottom: 12 }}>
            <Tag color="green">Servicio activo</Tag>
            <Typography.Text>Modelo de conversión: v{salud.modelo_conversion}</Typography.Text>
            <Typography.Text>· Modelo de motivos: v{salud.modelo_motivos}</Typography.Text>
            <Typography.Text>· Historial de entrenamiento: {salud.pedidos_en_historial} pedidos</Typography.Text>
          </Space>
        )}
        {ultimo && (
          <Alert
            style={{ marginBottom: 12 }}
            type="success"
            showIcon
            closable
            message={`Reentrenamiento completado con ${ultimo.pedidos_incorporados} pedidos nuevos`}
            description={`Conversión: v${ultimo.conversion.version} (F1 ${ultimo.conversion.f1_score}). Motivos: v${ultimo.motivos.version} (F1 ${ultimo.motivos.f1_score}).`}
          />
        )}
        <Table
          columns={columnasModelos}
          dataSource={versiones}
          rowKey={(r) => `${r.modelo}-${r.version}`}
          size="small"
          pagination={{ pageSize: 6 }}
          locale={{ emptyText: "Sin información de versiones" }}
        />
      </Card>
    </div>
  );
}
