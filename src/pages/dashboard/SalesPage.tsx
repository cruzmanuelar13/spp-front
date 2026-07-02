import { useMemo, useState } from "react";
import { Button, Card, Col, DatePicker, Empty, Input, Row, Space, Table, Tag, TimePicker, Typography, Upload } from "antd";
import type { ColumnsType } from "antd/es/table";
import type { UploadFile, UploadProps } from "antd";
import { FileUp, FileSpreadsheet, Upload as UploadIcon } from "lucide-react";

type SalesFileRow = {
  key: string;
  fileName: string;
  fileType: string;
  size: string;
  uploadedAt: string;
  status: string;
};

const initialFiles: SalesFileRow[] = [
  {
    key: "sample-1",
    fileName: "ventas_marzo_2026.xlsx",
    fileType: "Excel",
    size: "248 KB",
    uploadedAt: "13/06/2026 09:30",
    status: "Procesado",
  },
];

function formatFileSize(bytes?: number) {
  if (!bytes && bytes !== 0) return "-";
  if (bytes < 1024) return `${bytes} B`;
  const kilobytes = bytes / 1024;
  if (kilobytes < 1024) return `${kilobytes.toFixed(1)} KB`;
  return `${(kilobytes / 1024).toFixed(1)} MB`;
}

const columns: ColumnsType<SalesFileRow> = [
  { title: "Archivo", dataIndex: "fileName", key: "fileName" },
  { title: "Tipo", dataIndex: "fileType", key: "fileType" },
  { title: "Tamaño", dataIndex: "size", key: "size" },
  { title: "Fecha de carga", dataIndex: "uploadedAt", key: "uploadedAt" },
  {
    title: "Estado",
    dataIndex: "status",
    key: "status",
    render: (value: string) => <Tag color="orange">{value}</Tag>,
  },
];

export default function SalesPage() {
  const [uploadedFiles, setUploadedFiles] = useState<SalesFileRow[]>(initialFiles);

  const uploadProps: UploadProps = useMemo(
    () => ({
      multiple: true,
      accept: ".xls,.xlsx",
      showUploadList: false,
      beforeUpload: () => false,
      onChange: (info: { fileList: UploadFile[] }) => {
        const nextRows = info.fileList.map((file) => ({
          key: file.uid,
          fileName: file.name,
          fileType: file.name.toLowerCase().endsWith(".xlsx") || file.name.toLowerCase().endsWith(".xls") ? "Excel" : "Archivo",
          size: formatFileSize(file.size),
          uploadedAt: new Date().toLocaleString("es-PE", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
          }),
          status: "Pendiente",
        }));

        setUploadedFiles([...initialFiles, ...nextRows]);
      },
    }),
    []
  );

  return (
    <div className="dashboard-page-stack">
      <div>
        <Typography.Title level={2} style={{ marginBottom: 8, color: "#5b3327" }}>
          Ventas
        </Typography.Title>
        <Typography.Paragraph style={{ marginBottom: 0, color: "#7b5a4e" }}>
          Carga archivos de Excel y revisa aquí el historial de archivos subidos.
        </Typography.Paragraph>
      </div>

      <Card className="sales-upload-card" title="Cargar archivo Excel">
        <Upload.Dragger {...uploadProps} className="sales-uploader">
          <p className="ant-upload-drag-icon">
            <FileSpreadsheet size={44} strokeWidth={1.6} />
          </p>
          <p className="ant-upload-text">Arrastra aquí tu archivo o haz clic para seleccionarlo</p>
          <p className="ant-upload-hint">
            Solo archivos .xls o .xlsx. Esta vista es solamente visual y no envía nada al backend.
          </p>
        </Upload.Dragger>

        <Space className="sales-upload-actions" wrap>
          <Button icon={<UploadIcon size={16} />} className="dashboard-action-button">
            Cargar archivo
          </Button>
          <Button icon={<FileUp size={16} />} className="dashboard-secondary-button">
            Limpiar selección
          </Button>
        </Space>
      </Card>

      <Card className="sales-table-card" title="Archivos cargados">
        <Table
          columns={columns}
          dataSource={uploadedFiles}
          pagination={false}
          locale={{ emptyText: <Empty description="No hay archivos cargados todavía" /> }}
        />
      </Card>
    </div>
  );
}