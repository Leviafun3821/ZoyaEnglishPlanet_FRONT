import { useState, useEffect, useCallback, memo } from 'react';
import { Box, Typography, Button, Paper, CircularProgress, Alert, Checkbox } from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import type { GridColDef, GridRenderCellParams, GridRowClassNameParams } from '@mui/x-data-grid';
import { Refresh as RefreshIcon } from '@mui/icons-material';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import britishFlag2 from '../assets/BritishFlag2.jpg';
import { jwtDecode } from 'jwt-decode';
import { setupAxiosInterceptors } from '../axiosConfig';

// Типы для данных
interface ClientData {
  id: number;
  username: string;
  firstName: string;
  lastName: string;
  email: string;
  taskCount?: string | number;
}

interface TaskData {
  id: number;
  title: string;
  description: string;
  link: string;
  status: string;
}

interface ScheduleData {
  id: number;
  title: string;
  description: string;
  date: string;
  time: string;
  teacherId: string;
}

interface PaymentData {
  id: number;
  amount: string;
  dueDate: string;
  paidDate: string;
  status: string;
  comment: string;
  isPaid: boolean;
}

type DataRow = ClientData | TaskData | ScheduleData | PaymentData;

// Компонент боковой панели (окошко с кнопками)
const Sidebar = memo(({ activeSection, setActiveSectionCallback }: { activeSection: string; setActiveSectionCallback: (section: string) => void }) => (
  <Paper
    sx={{
      width: '30%',
      p: 0,
      boxShadow: '0 8px 16px rgba(0,0,0,0.3)',
      border: '2px solid #90caf9',
      height: '50vh',
      minHeight: '50vh',
      maxHeight: '50vh',
      backgroundColor: 'rgba(255, 255, 255, 0.9)',
      display: 'flex',
      flexDirection: 'column',
      position: 'absolute',
      left: '-50px',
      top: '120px',
      zIndex: 10,
    }}
  >
    <Box sx={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', pt: 3, pb: 3, px: 3, height: '100%' }}>
      <Button
        sx={{
          py: 2,
          border: '2px solid #2e7d32',
          boxShadow: '0 4px 8px rgba(0,0,255,0.2)',
          color: '#2e7d32',
          fontWeight: 'bold',
          fontSize: '1.1rem',
          width: '100%',
          backgroundColor: activeSection === 'client' ? 'rgba(46, 125, 50, 0.1)' : 'transparent',
          '&:hover': {
            backgroundColor: activeSection === 'client' ? 'rgba(46, 125, 50, 0.2)' : 'transparent',
          },
        }}
        onClick={() => setActiveSectionCallback('client')}
      >
        Клиент
      </Button>
      <Button
        sx={{
          py: 2,
          border: '2px solid #1976d2',
          boxShadow: '0 4px 8px rgba(0,0,255,0.2)',
          color: '#1976d2',
          fontWeight: 'bold',
          fontSize: '1.1rem',
          width: '100%',
          backgroundColor: activeSection === 'tasks' ? 'rgba(25, 118, 210, 0.1)' : 'transparent',
          '&:hover': {
            backgroundColor: activeSection === 'tasks' ? 'rgba(25, 118, 210, 0.2)' : 'transparent',
          },
        }}
        onClick={() => setActiveSectionCallback('tasks')}
      >
        Задачи
      </Button>
      <Button
        sx={{
          py: 2,
          border: '2px solid #f9a825',
          boxShadow: '0 4px 8px rgba(0,0,255,0.2)',
          color: '#f9a825',
          fontWeight: 'bold',
          fontSize: '1.1rem',
          width: '100%',
          backgroundColor: activeSection === 'schedules' ? 'rgba(249, 168, 37, 0.1)' : 'transparent',
          '&:hover': {
            backgroundColor: activeSection === 'schedules' ? 'rgba(249, 168, 37, 0.2)' : 'transparent',
          },
        }}
        onClick={() => setActiveSectionCallback('schedules')}
      >
        Расписание
      </Button>
      <Button
        sx={{
          py: 2,
          border: '2px solid #d32f2f',
          boxShadow: '0 4px 8px rgba(0,0,255,0.2)',
          color: '#d32f2f',
          fontWeight: 'bold',
          fontSize: '1.1rem',
          width: '100%',
          backgroundColor: activeSection === 'payments' ? 'rgba(211, 47, 47, 0.1)' : 'transparent',
          '&:hover': {
            backgroundColor: activeSection === 'payments' ? 'rgba(211, 47, 47, 0.2)' : 'transparent',
          },
        }}
        onClick={() => setActiveSectionCallback('payments')}
      >
        Оплата
      </Button>
    </Box>
  </Paper>
));

const ClientDashboard: React.FC = () => {
  const [data, setData] = useState<DataRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [activeSection, setActiveSection] = useState('client');
  const [userId, setUserId] = useState<string | null>(null);
  const navigate = useNavigate();

  // Проверка токена, роли и настройка interceptor
  useEffect(() => {
    const token = localStorage.getItem('jwtToken');
    if (!token) {
      navigate('/');
      return;
    }
    try {
      const decodedToken: any = jwtDecode(token);
      console.log('Decoded Token:', decodedToken);
      if (decodedToken.exp * 1000 < Date.now()) {
        localStorage.removeItem('jwtToken');
        localStorage.removeItem('userId');
        navigate('/');
        return;
      }
      if (decodedToken.role !== 'ROLE_CLIENT') {
        console.log('Role mismatch:', decodedToken.role);
        localStorage.removeItem('jwtToken');
        localStorage.removeItem('userId');
        navigate('/');
        return;
      }
      const id = decodedToken.id;
      if (!id) {
        navigate('/');
        return;
      }
      setUserId(id);
      setupAxiosInterceptors(navigate); // Настройка глобального interceptor
    } catch (error) {
      console.error('Ошибка декодирования токена:', error);
      localStorage.removeItem('jwtToken');
      localStorage.removeItem('userId');
      navigate('/');
    }
  }, [navigate]);

  const fetchClientData = async () => {
    if (!userId) return;
    setLoading(true);
    try {
      const res = await axios.get(`${import.meta.env.VITE_API_URL}/users/${userId}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('jwtToken')}` },
      });
      const clientData: ClientData[] = [{ id: 1, username: res.data.username, firstName: res.data.firstName, lastName: res.data.lastName, email: res.data.email }];
      const tasksRes = await axios.get(`${import.meta.env.VITE_API_URL}/tasks/user/${userId}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('jwtToken')}` },
      });
      const taskCount = tasksRes.data.length || 0;
      setData(clientData.map(row => ({ ...row, taskCount })));
    } catch (err: any) {
      setError('Ошибка загрузки данных клиента: ' + (err.response?.data?.message || err.message));
      setData([{ id: 1, username: 'Не определено', firstName: 'Не определено', lastName: 'Не определено', email: 'Не определено', taskCount: 'Не определено' }]);
    } finally {
      setLoading(false);
    }
  };

  const fetchTasksData = async () => {
    if (!userId) return;
    setLoading(true);
    try {
      const res = await axios.get(`${import.meta.env.VITE_API_URL}/tasks/user/${userId}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('jwtToken')}` },
      });
      const tasks: TaskData[] = res.data;
      setData(tasks.length > 0 ? tasks.map((t, index: number) => ({ id: index + 1, title: t.title, description: t.description, link: t.link, status: t.status })) : [{ id: 1, title: 'Нет информации', description: 'Нет информации', link: '', status: 'Нет информации' }]);
    } catch (err: any) {
      setError('Ошибка загрузки задач: ' + (err.response?.data?.message || err.message));
      setData([{ id: 1, title: 'Нет информации', description: 'Нет информации', link: '', status: 'Нет информации' }]);
    } finally {
      setLoading(false);
    }
  };

  const fetchSchedulesData = async () => {
    if (!userId) return;
    setLoading(true);
    try {
      const res = await axios.get(`${import.meta.env.VITE_API_URL}/schedules/user/${userId}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('jwtToken')}` },
      });
      const schedules: ScheduleData[] = res.data;
      const tasksRes = await axios.get(`${import.meta.env.VITE_API_URL}/tasks/user/${userId}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('jwtToken')}` },
      });
      const tasks: TaskData[] = tasksRes.data || [];
      setData(schedules.length > 0 ? schedules.map((s, index: number) => ({
        id: index + 1,
        title: tasks[index]?.title || 'Нет данных',
        description: tasks[index]?.description || 'Нет данных',
        date: s.date,
        time: s.time,
        teacherId: s.teacherId || 'Нет информации'
      })) : [{ id: 1, title: 'Нет данных', description: 'Нет данных', date: 'Нет информации', time: 'Нет информации', teacherId: 'Нет информации' }]);
    } catch (err: any) {
      setError('Ошибка загрузки расписания: ' + (err.response?.data?.message || err.message));
      setData([{ id: 1, title: 'Нет данных', description: 'Нет данных', date: 'Нет информации', time: 'Нет информации', teacherId: 'Нет информации' }]);
    } finally {
      setLoading(false);
    }
  };

  const fetchPaymentsData = async () => {
    if (!userId) return;
    setLoading(true);
    try {
      const res = await axios.get(`${import.meta.env.VITE_API_URL}/payments/user/${userId}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('jwtToken')}` },
      });
      const payments: PaymentData[] = res.data;
      setData(payments.length > 0 ? payments.map((p, index: number) => ({
        id: index + 1,
        amount: p.amount,
        dueDate: p.dueDate,
        paidDate: p.paidDate || 'Нет информации',
        status: p.status,
        comment: '',
        isPaid: p.status.toUpperCase() === 'PAID'
      })) : [{ id: 1, amount: 'Нет информации', dueDate: 'Нет информации', paidDate: 'Нет информации', status: 'Нет информации', comment: '', isPaid: false }]);
    } catch (err: any) {
      setError('Ошибка загрузки оплат: ' + (err.response?.data?.message || err.message));
      setData([{ id: 1, amount: 'Нет информации', dueDate: 'Нет информации', paidDate: 'Нет информации', status: 'Нет информации', comment: '', isPaid: false }]);
    } finally {
      setLoading(false);
    }
  };

  const setActiveSectionCallback = useCallback((section: string) => {
    setActiveSection(section);
  }, []);

  useEffect(() => {
    setData([]);
    if (activeSection === 'client') fetchClientData();
    else if (activeSection === 'tasks') fetchTasksData();
    else if (activeSection === 'schedules') fetchSchedulesData();
    else if (activeSection === 'payments') fetchPaymentsData();
  }, [activeSection, userId]);

  const handleRefresh = () => {
    if (activeSection === 'client') fetchClientData();
    else if (activeSection === 'tasks') fetchTasksData();
    else if (activeSection === 'schedules') fetchSchedulesData();
    else if (activeSection === 'payments') fetchPaymentsData();
  };

  const columns: GridColDef[] = {
    client: [
      { field: 'username', headerName: 'Ник', width: 150 },
      { field: 'firstName', headerName: 'Имя', width: 150 },
      { field: 'lastName', headerName: 'Фамилия', width: 150 },
      { field: 'email', headerName: 'Электронная почта', width: 250 },
      { field: 'taskCount', headerName: 'Количество задач', width: 250 },
    ],
    tasks: [
      { field: 'title', headerName: 'Название задачи', width: 250 },
      { field: 'description', headerName: 'Описание', width: 300 },
      { field: 'link', headerName: 'Ссылка', width: 250, renderCell: (params: GridRenderCellParams) => (
        <a href={params.row.link} target="_blank" rel="noopener noreferrer">{params.row.link}</a>
      )},
      { field: 'status', headerName: 'Статус', width: 150 },
    ],
    schedules: [
      { field: 'title', headerName: 'Название задачи', width: 250 },
      { field: 'description', headerName: 'Описание', width: 200 },
      { field: 'date', headerName: 'Дата', width: 150 },
      { field: 'time', headerName: 'Время', width: 150 },
      { field: 'teacherId', headerName: 'Учитель', width: 150 },
    ],
    payments: [
      { field: 'amount', headerName: 'Сумма (BYN)', width: 150 },
      { field: 'dueDate', headerName: 'Срок оплаты', width: 150 },
      { field: 'paidDate', headerName: 'Дата оплаты', width: 150 },
      { field: 'status', headerName: 'Статус', width: 150 },
      { field: 'isPaid', headerName: 'Оплата', width: 120, renderCell: (params: GridRenderCellParams) => (
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
          <Checkbox
            checked={params.row.isPaid}
            icon={<span style={{ color: 'red', fontSize: '40px' }}>✗</span>}
            checkedIcon={<span style={{ color: 'green', fontSize: '40px' }}>✓</span>}
            disabled
          />
        </Box>
      )},
      { field: 'comment', headerName: 'Комментарий', width: 200 },
    ],
  }[activeSection] || [];

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'flex-start',
        height: '100vh',
        width: '90vw',
        backgroundImage: `url(${britishFlag2})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
        backgroundColor: 'rgba(240, 244, 248, 0.7)',
        p: 2,
        position: 'relative',
      }}
    >
      <Typography variant="h2" sx={{ color: '#333', textShadow: '1px 1px 2px rgba(0,0,0,0.1)', mb: 4, fontWeight: 'bold' }}>
        Панель клиента
      </Typography>
      <Box sx={{ display: 'flex', flexDirection: 'row', width: '100%', maxWidth: '1400px', mt: 3, alignItems: 'flex-start', position: 'relative' }}>
        <Sidebar key={activeSection} activeSection={activeSection} setActiveSectionCallback={setActiveSectionCallback} />
        <Box sx={{ width: '70%', p: 3, ml: '30%' }}>
          <Button
            variant="contained"
            color="primary"
            startIcon={<RefreshIcon />}
            onClick={handleRefresh}
            sx={{ mb: 3, boxShadow: '0 6px 12px rgba(0,0,0,0.2)', padding: '10px 20px', fontSize: '18px' }}
          >
            Обновить данные
          </Button>
          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
              <CircularProgress size={60} />
            </Box>
          ) : error ? (
            <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>
          ) : (
            <Paper sx={{ p: 2, boxShadow: '0 6px 12px rgba(0,0,0,0.2)', height: '50vh', minHeight: '50vh', maxHeight: '50vh' }}>
              <DataGrid
                rows={data}
                columns={columns}
                getRowId={(row) => row.id || Math.random().toString(36).substr(2, 9)}
                getRowClassName={(params: GridRowClassNameParams) => (params.indexRelativeToCurrentPage % 2 === 0 ? 'even-row' : 'odd-row')}
                initialState={{ pagination: { paginationModel: { pageSize: 5 } } }}
                pageSizeOptions={[5]}
                sx={{
                  border: '2px solid #90caf9',
                  '& .MuiDataGrid-cell': { fontWeight: '500', color: '#333', padding: '15px' },
                  '& .MuiDataGrid-columnHeader': { fontWeight: 'bold', color: '#1565c0', backgroundColor: '#f0f4f8', padding: '15px' },
                  '& .even-row': { backgroundColor: 'rgba(255, 255, 255, 0.9)' },
                  '& .odd-row': { backgroundColor: 'rgba(240, 244, 248, 0.9)' },
                  height: '100%',
                  width: '100%',
                  maxHeight: '100%',
                  overflow: 'auto',
                }}
              />
            </Paper>
          )}
        </Box>
      </Box>
    </Box>
  );
};

export default ClientDashboard;