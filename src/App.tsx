import { ConfigProvider } from 'antd';
import esES from 'antd/locale/es_ES';
import dayjs from 'dayjs';
import 'dayjs/locale/es';
import AppRoutes from './routes';

// Calendarios, paginación y textos internos de Ant Design en español
dayjs.locale('es');

function App() {
  return (
    <ConfigProvider locale={esES}>
      <AppRoutes />
    </ConfigProvider>
  );
}

export default App
