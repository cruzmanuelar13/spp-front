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
import { TrendingUp, Package, CalendarRange, Award, RefreshCw } from "lucide-react";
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
      <span style={{ fontWeight: 600, color: "#5b3327" }}>{value} und.</span>
    ),
  },
];

export default function ReportsPage() {
  const [daysAhead, setDaysAhead] = useState(7);
  const [data, setData] = useState<LatestPredictions | null>(null);
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);

  const fetchLatest = async (days: number) => {
    setLoading(true);
    try {
      const response = await predictionsService.getLatest(days);
      setData(response.data);
    } catch (error) {
      message.error("Error al cargar las proyecciones");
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
    } catch (error: any) {
      const errorMessage =
        error?.response?.data?.message ?? "Error al generar la proyección";
      message.error(
        Array.isArray(errorMessage) ? errorMessage.join(", ") : errorMessage
      );
    } finally {
      setGenerating(false);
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
          Estimado de demanda para ayudarte a planificar producción e insumos.
        </Typography.Paragraph>
      </div>

      <Space align="center" style={{ justifyContent: "space-between", width: "100%", flexWrap: "wrap" }}>
        <Typography.Text style={{ color: "#7b5a4e" }}>
          Mostrando proyección para:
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
          >
            {hasPredictions ? "Actualizar proyección" : "Generar proyección"}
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
          <Empty description="Todavía no hay proyecciones generadas para este rango">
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
                  suffix="und."
                  valueStyle={{ color: "#5b3327" }}
                  prefix={<TrendingUp size={18} style={{ marginRight: 4 }} />}
                />
              </Card>
            </Col>
            <Col xs={24} sm={12} lg={6}>
              <Card className="order-card">
                <Statistic
                  title="Producto con más demanda"
                  value={topProduct.name}
                  valueStyle={{ color: "#5b3327", fontSize: 18 }}
                  prefix={<Award size={18} style={{ marginRight: 4 }} />}
                />
              </Card>
            </Col>
            <Col xs={24} sm={12} lg={6}>
              <Card className="order-card">
                <Statistic
                  title="Día de mayor demanda"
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
                  formatter={(value) => [`${Number(value)} und.`, "Proyectado"]}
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
                      formatter={(value) => [`${Number(value)} und.`, "Proyectado"]}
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