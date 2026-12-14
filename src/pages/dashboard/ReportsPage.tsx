import { useEffect, useState } from "react";
import {
  Button,
  Card,
  Col,
  Empty,
  Row,
  Select,
  Space,
  Spin,
  Statistic,
  Table,
  Tag,
  Typography,
  message,
} from "antd";
import type { ColumnsType } from "antd/es/table";
import { TrendingUp, Package, CalendarRange, Award, RefreshCw, Cpu } from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  BarChart,
  Bar,
} from "recharts";
import {
  predictionsService,
} from "../../services/predictions.service";
import type { LatestPredictions, PredictionByProduct } from "../../types/predictions";

const rangeOptions = [
  { label: "Próximos 7 días", value: 7 },
  { label: "Próximos 15 días", value: 15 },
  { label: "Próximos 30 días", value: 30 },
];

const columns: ColumnsType<PredictionByProduct> = [
  {
    title: "#",
    key: "rank",
    width: 56,
    render: (_, __, index) => (
      <span style={{ color: "#a9856f", fontWeight: 600 }}>{index + 1}</span>
    ),
  },
  { title: "Producto", dataIndex: "name", key: "name" },
  {
    title: "Categoría",
    dataIndex: "category",
    key: "category",
    render: (value: string) => <Tag color="brown">{value}</Tag>,
  },
  {
    title: "Unidades proyectadas",
    dataIndex: "total_predicted",
    key: "total_predicted",
    align: "right",
    render: (value: number) => (
      <span style={{ fontWeight: 600, color: "#5b3327" }}>{value} unidades</span>
    ),
  },
];

const apiError = (error: any, fallback: string) => {
  const m = error?.response?.data?.message ?? fallback;
  return Array.isArray(m) ? m.join(", ") : m;
};

const fmt = (n: number | null | undefined, d = 2) => (n === null || n === undefined ? "—" : n.toFixed(d));

export default function ReportsPage() {
  const [daysAhead, setDaysAhead] = useState(7);
  const [data, setData] = useState<LatestPredictions | null>(null);
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [training, setTraining] = useState(false);

  const fetchLatest = async (days: number) => {
    setLoading(true);
    try {
      const response = await predictionsService.getLatest(days);
      setData(response.data);
    } catch (error) {
      setData(null);
      message.error(apiError(error, "No se pudo cargar la proyección"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLatest(daysAhead);
  }, [daysAhead]);

  const handleGenerate = async () => {
    setGenerating(true);
    try {
      await predictionsService.generate(daysAhead);
      message.success("Proyección generada correctamente");
      fetchLatest(daysAhead);
    } catch (error) {
      message.error(apiError(error, "No se pudo generar la proyección"));
    } finally {
      setGenerating(false);
    }
  };

  const handleTrain = async () => {
    setTraining(true);
    try {
      await predictionsService.train();
      message.success("Modelo reentrenado y proyección actualizada");
      fetchLatest(daysAhead);
    } catch (error) {
      message.error(apiError(error, "No se pudo reentrenar el modelo"));
    } finally {
      setTraining(false);
    }
  };

  const hasPredictions = data?.hasPredictions ?? false;
  const byDay = data?.byDay ?? [];
  const byProduct = data?.byProduct ?? [];
  const totalPredictedOverall = data?.totalPredictedOverall ?? 0;

  const bestDay = byDay.length
    ? [...byDay].sort((a, b) => b.total_predicted - a.total_predicted)[0]
    : null;
  const topProduct = byProduct.length ? byProduct[0] : null;

  return (
    <div className="dashboard-page-stack">
      <div>
        <Typography.Title level={2} style={{ marginBottom: 8, color: "#5b3327" }}>
          Proyección de ventas
        </Typography.Title>
        <Typography.Paragraph style={{ marginBottom: 0, color: "#7b5a4e" }}>
          Estimación de la demanda para planificar la producción y los insumos.
        </Typography.Paragraph>
      </div>

      <Space align="center" style={{ justifyContent: "space-between", width: "100%", flexWrap: "wrap" }}>
        <Typography.Text style={{ color: "#7b5a4e" }}>
          Mostrando la proyección para:
        </Typography.Text>
        <Space wrap>
          <Select
            value={daysAhead}
            onChange={setDaysAhead}
            options={rangeOptions}
            style={{ width: 200 }}
          />
          <Button
            icon={<RefreshCw size={16} />}
            onClick={handleGenerate}
            loading={generating}
            disabled={training}
          >
            {hasPredictions ? "Actualizar proyección" : "Generar proyección"}
          </Button>
          <Button icon={<Cpu size={16} />} onClick={handleTrain} loading={training} disabled={generating}>
            Reentrenar modelo
          </Button>
        </Space>
      </Space>

      {loading && (
        <div style={{ display: "flex", justifyContent: "center", padding: "48px 0" }}>
          <Spin size="large" />
        </div>
      )}

      {!loading && !hasPredictions && (
        <Card className="order-card">
          <Empty description="Aún no se han generado proyecciones para este rango">
            <Button type="primary" onClick={handleGenerate} loading={generating}>
              Generar proyección ahora
            </Button>
          </Empty>
        </Card>
      )}

      {!loading && hasPredictions && bestDay && topProduct && (
        <>
          <Row gutter={[16, 16]}>
            <Col xs={24} sm={12} lg={6}>
              <Card className="order-card">
                <Statistic
                  title="Total proyectado"
                  value={totalPredictedOverall}
                  suffix="unidades"
                  valueStyle={{ color: "#5b3327" }}
                  prefix={<TrendingUp size={18} style={{ marginRight: 4 }} />}
                />
              </Card>
            </Col>
            <Col xs={24} sm={12} lg={6}>
              <Card className="order-card">
                <Statistic
                  title="Producto con mayor demanda"
                  value={topProduct.name}
                  valueStyle={{ color: "#5b3327", fontSize: 18 }}
                  prefix={<Award size={18} style={{ marginRight: 4 }} />}
                />
              </Card>
            </Col>
            <Col xs={24} sm={12} lg={6}>
              <Card className="order-card">
                <Statistic
                  title="Día con mayor demanda"
                  value={bestDay.prediction_date}
                  valueStyle={{ color: "#5b3327", fontSize: 18 }}
                  prefix={<CalendarRange size={18} style={{ marginRight: 4 }} />}
                />
              </Card>
            </Col>
            <Col xs={24} sm={12} lg={6}>
              <Card className="order-card">
                <Statistic
                  title="Productos analizados"
                  value={byProduct.length}
                  suffix="productos"
                  valueStyle={{ color: "#5b3327" }}
                  prefix={<Package size={18} style={{ marginRight: 4 }} />}
                />
              </Card>
            </Col>
          </Row>

          <Card className="order-card" title="Demanda estimada por día">
            <ResponsiveContainer width="100%" height={280}>
              <AreaChart data={byDay} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorDemand" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#a9663f" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#a9663f" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0e6dd" />
                <XAxis dataKey="prediction_date" tick={{ fill: "#7b5a4e", fontSize: 12 }} />
                <YAxis tick={{ fill: "#7b5a4e", fontSize: 12 }} allowDecimals={false} />
                <Tooltip
                  formatter={(value) => [`${Number(value)} unidades`, "Proyectado"]}
                  contentStyle={{ borderRadius: 8, borderColor: "#e8d9cd" }}
                />
                <Area
                  type="monotone"
                  dataKey="total_predicted"
                  stroke="#a9663f"
                  strokeWidth={2}
                  fill="url(#colorDemand)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </Card>

          {data?.model && (
            <Card className="order-card" title="Modelo de proyección en producción" size="small">
              <Space wrap size={[24, 8]}>
                <Typography.Text>
                  <strong>{data.model.algorithm}</strong> · versión {data.model.version}
                </Typography.Text>
                <Typography.Text>MAE: <strong>{fmt(data.model.mae)}</strong> unidades</Typography.Text>
                <Typography.Text>RMSE: <strong>{fmt(data.model.rmse)}</strong> unidades</Typography.Text>
                <Typography.Text>MAPE: <strong>{fmt(data.model.mape, 1)} %</strong></Typography.Text>
                {data.generatedAt && (
                  <Typography.Text type="secondary">
                    Generada el {new Date(data.generatedAt).toLocaleString("es-PE")}
                  </Typography.Text>
                )}
              </Space>
              {data.model.description && (
                <Typography.Paragraph type="secondary" style={{ margin: "8px 0 0" }}>
                  Datos de entrenamiento: {data.model.description}
                </Typography.Paragraph>
              )}
            </Card>
          )}

          <Row gutter={[16, 16]}>
            <Col xs={24} lg={12}>
              <Card className="order-card" title="Productos con mayor demanda estimada" style={{ height: "100%" }}>
                <ResponsiveContainer width="100%" height={280}>
                  <BarChart
                    data={byProduct}
                    layout="vertical"
                    margin={{ top: 10, right: 24, left: 10, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0e6dd" horizontal={false} />
                    <XAxis type="number" tick={{ fill: "#7b5a4e", fontSize: 12 }} allowDecimals={false} />
                    <YAxis
                      type="category"
                      dataKey="name"
                      width={130}
                      tick={{ fill: "#5b3327", fontSize: 12 }}
                    />
                    <Tooltip
                      formatter={(value) => [`${Number(value)} unidades`, "Proyectado"]}
                      contentStyle={{ borderRadius: 8, borderColor: "#e8d9cd" }}
                    />
                    <Bar dataKey="total_predicted" fill="#c98550" radius={[0, 6, 6, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </Card>
            </Col>

            <Col xs={24} lg={12}>
              <Card className="order-card" title="Detalle por producto" style={{ height: "100%" }}>
                <Table
                  columns={columns}
                  dataSource={byProduct}
                  rowKey="product_id"
                  pagination={false}
                  size="middle"
                />
              </Card>
            </Col>
          </Row>
        </>
      )}
    </div>
  );
}