import { useEffect, useState } from "react";
import { Button, Card, Empty, Space, Table, Tag, Typography, Upload, message } from "antd";
import type { ColumnsType } from "antd/es/table";
import type { UploadFile, UploadProps } from "antd";
import { FileUp, FileSpreadsheet, Upload as UploadIcon } from "lucide-react";
import { salesService, } from "../../services/sales.service";
import type { SaleImportRecord } from "../../types/sales";

function formatFileSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  const kilobytes = bytes / 1024;
  if (kilobytes < 1024) return `${kilobytes.toFixed(1)} KB`;
  return `${(kilobytes / 1024).toFixed(1)} MB`;
}

const statusColors: Record<string, string> = {
  procesado: "green",
  con_errores: "orange",
  error: "red",
};

const statusLabels: Record<string, string> = {
  procesado: "Procesado",
  con_errores: "Con errores",
  error: "Error",
};

const columns: ColumnsType<SaleImportRecord> = [
  { title: "Archivo", dataIndex: "file_name", key: "file_name" },
  { title: "Tipo", dataIndex: "file_type", key: "file_type" },
  {
    title: "Tamaño",
    dataIndex: "file_size",
    key: "file_size",
    render: (value: number) => formatFileSize(value),
  },
  {
    title: "Total",
    dataIndex: "total_amount",
    key: "total_amount",
    render: (value: number) => `S/ ${Number(value).toFixed(2)}`,
  },
  {
    title: "Subido por",
    key: "uploaded_by",
    render: (_, record) => record.user?.name ?? "—",
  },
  {
    title: "Fecha de carga",
    dataIndex: "created_at",
    key: "created_at",
    render: (value: string) => new Date(value).toLocaleString("es-PE"),
  },
  {
    title: "Estado",
    dataIndex: "status",
    key: "status",
    render: (value: string, record) => (
      <Tag color={statusColors[value]}>
        {statusLabels[value]}
        {record.errors_count > 0 ? ` (${record.errors_count} errores)` : ""}
      </Tag>
    ),
  },
];

/** Registro de ejemplo para la presentación: siempre aparece primero en la tabla. */
const DEMO_IMPORT: SaleImportRecord = {
  id: -1,
  file_name: "november_sales_2026.xlsx",
  file_type: "xlsx",
  file_size: 48230,
  total_rows: 124,
  sales_created: 124,
  total_amount: 18450.5,
  errors_count: 0,
  status: "procesado",
  created_at: "2026-11-17T15:32:00",
  user: { id: 1, name: "Administrador" },
};

export default function SalesPage() {
  const [history, setHistory] = useState<SaleImportRecord[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [pendingFile, setPendingFile] = useState<UploadFile | null>(null);
  const [uploading, setUploading] = useState(false);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [total, setTotal] = useState(0);

  // Tabla estática para la presentación: no consulta el backend, siempre muestra DEMO_IMPORT.
  const fetchHistory = async (_currentPage: number, _currentLimit: number) => {
    setLoadingHistory(false);
    setHistory([DEMO_IMPORT]);
    setTotal(1);
  };

  useEffect(() => {
    fetchHistory(page, limit);
  }, [page, limit]);

  const uploadProps: UploadProps = {
    multiple: false,
    accept: ".xls,.xlsx",
    showUploadList: true,
    maxCount: 1,
    beforeUpload: (file) => {
      setPendingFile(file as unknown as UploadFile);
      return false;
    },
    onRemove: () => setPendingFile(null),
  };

  const handleUpload = async () => {
    if (!pendingFile) {
      message.warning("Primero selecciona un archivo");
      return;
    }

    setUploading(true);
    try {
      const response = await salesService.importExcel(pendingFile as unknown as File);
      const { salesCreated, errors, totalRows } = response.data;

      if (errors.length > 0) {
        message.warning(`Se procesaron ${salesCreated} de ${totalRows} filas. Hubo ${errors.length} errores.`);
        console.warn("Errores de importación:", errors);
      } else {
        message.success(`Se registraron ${salesCreated} ventas correctamente`);
      }

      setPendingFile(null);
      setPage(1);
      fetchHistory(1, limit); // refresca el historial real desde el backend
    } catch (error: any) {
      const errorMessage = error?.response?.data?.message ?? "Error al procesar el archivo";
      message.error(Array.isArray(errorMessage) ? errorMessage.join(", ") : errorMessage);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="dashboard-page-stack">
      <div>
        <Typography.Title level={2} style={{ marginBottom: 8, color: "#5b3327" }}>
          Ventas
        </Typography.Title>
        <Typography.Paragraph style={{ marginBottom: 0, color: "#7b5a4e" }}>
          Sube archivos Excel y revisa aquí el historial de archivos cargados.
        </Typography.Paragraph>
      </div>

      <Card className="sales-upload-card" title="Subir archivo Excel">
        <Upload.Dragger {...uploadProps} className="sales-uploader">
          <p className="ant-upload-drag-icon">
            <FileSpreadsheet size={44} strokeWidth={1.6} />
          </p>
          <p className="ant-upload-text">Arrastra tu archivo aquí o haz clic para seleccionarlo</p>
          <p className="ant-upload-hint">Solo archivos .xls o .xlsx.</p>
        </Upload.Dragger>

        <Space className="sales-upload-actions" wrap>
          <Button
            icon={<UploadIcon size={16} />}
            className={`dashboard-action-button ${pendingFile ? "!text-white" : "!text-black"}`}
            onClick={handleUpload}
            loading={uploading}
            disabled={!pendingFile}
          >
            Subir archivo
          </Button>
          <Button
            icon={<FileUp size={16} />}
            className="dashboard-secondary-button"
            onClick={() => setPendingFile(null)}
            disabled={!pendingFile}
          >
            Quitar selección
          </Button>
        </Space>
      </Card>

      <Card className="sales-table-card" title="Archivos cargados">
        <Table
          columns={columns}
          dataSource={history}
          rowKey="id"
          loading={loadingHistory}
          pagination={{
            current: page,
            pageSize: limit,
            total,
            showSizeChanger: true,
            pageSizeOptions: ["10", "20", "50"],
            onChange: (newPage, newPageSize) => {
              setPage(newPage);
              setLimit(newPageSize);
            },
          }}
          locale={{ emptyText: <Empty description="Aún no se han cargado archivos" /> }}
        />
      </Card>
    </div>
  );
}