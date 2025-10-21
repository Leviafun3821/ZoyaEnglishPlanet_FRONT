import { useState, useEffect } from 'react';
import { Box, Typography, Button, Paper, Dialog, DialogTitle, DialogContent, DialogActions, TextField, Alert, Select, MenuItem, Checkbox } from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import type { GridRenderCellParams, GridRowParams, GridCellParams } from '@mui/x-data-grid';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import britishFlag from '../assets/BritishFlag.jpg';
import { jwtDecode } from 'jwt-decode';
import { setupAxiosInterceptors } from '../axiosConfig';

// Типы для данных
interface ClientData {
  id: number;
  username: string;
  firstName: string;
  lastName: string;
  email: string;
  role: string;
}

interface TaskData {
  id: number;
  userId: number;
  title: string;
  description: string;
  link: string;
  status: string;
}

interface ScheduleData {
  id: number;
  date: string;
  time: string;
  userId: number;
  teacherId: number | null;
  taskId: number;
}

interface PaymentData {
  id: number;
  userId: number;
  amount: number;
  dueDate: string;
  paidDate: string | null;
  status: string;
}

const ZoyaAdmin: React.FC = () => {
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
      if (decodedToken.exp * 1000 < Date.now()) {
        localStorage.removeItem('jwtToken');
        localStorage.removeItem('userId');
        navigate('/');
        return;
      }
      if (decodedToken.role !== 'ROLE_ADMIN') {
        localStorage.removeItem('jwtToken');
        localStorage.removeItem('userId');
        navigate('/');
        return;
      }
      setupAxiosInterceptors(navigate); // Настройка глобального interceptor
    } catch (error) {
      console.error('Ошибка декодирования токена:', error);
      localStorage.removeItem('jwtToken');
      localStorage.removeItem('userId');
      navigate('/');
    }
  }, [navigate]);

  const [selectedSection, setSelectedSection] = useState<string | null>(null);
  const [clients, setClients] = useState<ClientData[]>([]);
  const [tasks, setTasks] = useState<TaskData[]>([]);
  const [schedules, setSchedules] = useState<ScheduleData[]>([]);
  const [payments, setPayments] = useState<PaymentData[]>([]);
  const [loading, setLoading] = useState(false);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [updateModalOpen, setUpdateModalOpen] = useState(false);
  const [selectIdModalOpen, setSelectIdModalOpen] = useState(false);
  const [deleteIdModalOpen, setDeleteIdModalOpen] = useState(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [createData, setCreateData] = useState({
    firstName: '', lastName: '', email: '', username: '', password: '', amount: 0,
    title: '', description: '', link: '', status: 'Не выполнено', userId: '',
    date: '', time: '', teacherId: '', taskId: '',
    dueDate: '', paymentAmount: 0, paymentUserId: '', paymentStatus: 'PENDING',
  });
  const [updateData, setUpdateData] = useState<{
    id: number | null;
    firstName: string;
    lastName: string;
    email: string;
    username: string;
    password?: string;
    role: string;
    title: string;
    description: string;
    link: string;
    taskStatus: string;
    taskUserId: string;
    scheduleDate: string;
    scheduleTime: string;
    scheduleUserId: string;
    scheduleTeacherId: string;
    scheduleTaskId: string;
    paymentId: number | null;
    paymentAmount: number;
    paymentDueDate: string;
    paymentPaidDate: string;
    paymentUserId: string;
    paymentStatus: string;
  }>({
    id: null,
    firstName: '',
    lastName: '',
    email: '',
    username: '',
    password: '',
    role: 'CLIENT',
    title: '',
    description: '',
    link: '',
    taskStatus: 'Не выполнено',
    taskUserId: '',
    scheduleDate: '',
    scheduleTime: '',
    scheduleUserId: '',
    scheduleTeacherId: '',
    scheduleTaskId: '',
    paymentId: null,
    paymentAmount: 0,
    paymentDueDate: '',
    paymentPaidDate: '',
    paymentUserId: '',
    paymentStatus: 'PENDING',
  });
  const [selectedId, setSelectedId] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSectionClick = (section: string) => {
    setSelectedSection(section);
    setClients([]);
    setTasks([]);
    setSchedules([]);
    setPayments([]);
    if (section === 'schedule') {
      fetchClients();
      fetchTasks();
    }
  };

  const handleBack = () => {
    setSelectedSection(null);
    setClients([]);
    setTasks([]);
    setSchedules([]);
    setPayments([]);
  };

  const fetchClients = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${import.meta.env.VITE_API_URL}/users`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('jwtToken')}` },
      });
      setClients(response.data);
    } catch (error: any) {
      console.error('Ошибка при загрузке клиентов:', error.response?.data || error.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchTasks = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${import.meta.env.VITE_API_URL}/tasks`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('jwtToken')}` },
      });
      setTasks(response.data);
    } catch (error: any) {
      console.error('Ошибка при загрузке задач:', error.response?.data || error.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchSchedules = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${import.meta.env.VITE_API_URL}/schedules`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('jwtToken')}` },
      });
      setSchedules(response.data);
    } catch (error: any) {
      console.error('Ошибка при загрузке расписания:', error.response?.data || error.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchPayments = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${import.meta.env.VITE_API_URL}/payments`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('jwtToken')}` },
      });
      setPayments(response.data);
      if (response.data.length > 0 && !clients.length) fetchClients();
    } catch (error: any) {
      console.error('Ошибка при загрузке платежей:', error.response?.data || error.message);
      setError('Не удалось загрузить платежи. Проверьте сервер.');
    } finally {
      setLoading(false);
    }
  };

  const getUserNameById = (userId: number) => {
    const user = clients.find((client) => client.id === userId);
    return user ? user.username : 'Неизвестно';
  };

  const getTaskTitleById = (taskId: number) => {
    const task = tasks.find((task) => task.id === taskId);
    return task ? task.title : 'Неизвестно';
  };

  const handleCreateChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement> | { target: { value: string; name: string } }) => {
    const { name, value } = e.target;
    setCreateData((prev) => ({ ...prev, [name]: value }));
  };

  const handleCreateOpen = () => setCreateModalOpen(true);
  const handleCreateClose = () => {
    setCreateModalOpen(false);
    setCreateData({
      firstName: '', lastName: '', email: '', username: '', password: '', amount: 0,
      title: '', description: '', link: '', status: 'Не выполнено', userId: '',
      date: '', time: '', teacherId: '', taskId: '',
      dueDate: '', paymentAmount: 0, paymentUserId: '', paymentStatus: 'PENDING',
    });
    setError('');
    setSuccess('');
  };

  const handleCreateSubmit = async () => {
    setLoading(true);
    try {
      if (selectedSection === 'clients') {
        await axios.post(`${import.meta.env.VITE_API_URL}/users`, {
          firstName: createData.firstName,
          lastName: createData.lastName,
          email: createData.email,
          username: createData.username,
          password: createData.password,
          role: 'CLIENT',
          amount: createData.amount,
        }, {
          headers: { Authorization: `Bearer ${localStorage.getItem('jwtToken')}` },
        });
        setSuccess('Клиент создан успешно!');
        fetchClients();
      } else if (selectedSection === 'tasks') {
        await axios.post(`${import.meta.env.VITE_API_URL}/tasks`, {
          title: createData.title,
          description: createData.description,
          link: createData.link,
          status: createData.status,
          userId: parseInt(createData.userId),
        }, {
          headers: { Authorization: `Bearer ${localStorage.getItem('jwtToken')}` },
        });
        setSuccess('Задача создана успешно!');
        fetchTasks();
      } else if (selectedSection === 'schedule') {
        await axios.post(`${import.meta.env.VITE_API_URL}/schedules`, {
          date: createData.date,
          time: createData.time,
          userId: parseInt(createData.userId),
          teacherId: createData.teacherId ? parseInt(createData.teacherId) : null,
          taskId: parseInt(createData.taskId),
        }, {
          headers: { Authorization: `Bearer ${localStorage.getItem('jwtToken')}` },
        });
        setSuccess('Расписание создано успешно!');
        fetchSchedules();
      } else if (selectedSection === 'payments') {
        await axios.post(`${import.meta.env.VITE_API_URL}/payments`, {
          amount: createData.paymentAmount,
          dueDate: createData.dueDate,
          userId: parseInt(createData.paymentUserId),
          status: createData.paymentStatus,
        }, {
          headers: { Authorization: `Bearer ${localStorage.getItem('jwtToken')}` },
        });
        setSuccess('Платеж создан успешно!');
        fetchPayments();
      }
      setTimeout(() => setSuccess(''), 3000);
      handleCreateClose();
    } catch (error: any) {
      setError(error.response?.data?.message || error.message || `Ошибка при создании ${selectedSection}`);
      setTimeout(() => setError(''), 3000);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectIdOpen = () => {
    setSelectIdModalOpen(true);
    setSelectedId('');
    setError('');
  };

  const handleSelectIdClose = () => {
    setSelectIdModalOpen(false);
    setSelectedId('');
  };

  const handleSelectIdSubmit = async () => {
    if (!selectedId || selectedId.length === 0) {
      setError('Пожалуйста, введите ID');
      return;
    }
    setLoading(true);
    try {
      if (selectedSection === 'clients') {
        const response = await axios.get(`${import.meta.env.VITE_API_URL}/users/${selectedId}`, {
          headers: { Authorization: `Bearer ${localStorage.getItem('jwtToken')}` },
        });
        setUpdateData({
          ...response.data,
          id: response.data.id,
          role: response.data.role,
          firstName: response.data.firstName || '',
          lastName: response.data.lastName || '',
          email: response.data.email || '',
          username: response.data.username || '',
          password: '',
        });
      } else if (selectedSection === 'tasks') {
        const response = await axios.get(`${import.meta.env.VITE_API_URL}/tasks/${selectedId}`, {
          headers: { Authorization: `Bearer ${localStorage.getItem('jwtToken')}` },
        });
        setUpdateData({
          ...response.data,
          id: response.data.id,
          taskStatus: response.data.status || 'Не выполнено',
          taskUserId: response.data.userId?.toString() || '',
          title: response.data.title || '',
          description: response.data.description || '',
          link: response.data.link || '',
        });
      } else if (selectedSection === 'schedule') {
        const response = await axios.get(`${import.meta.env.VITE_API_URL}/schedules/${selectedId}`, {
          headers: { Authorization: `Bearer ${localStorage.getItem('jwtToken')}` },
        });
        setUpdateData({
          ...response.data,
          id: response.data.id,
          scheduleDate: response.data.date || '',
          scheduleTime: response.data.time || '',
          scheduleUserId: response.data.userId?.toString() || '',
          scheduleTeacherId: response.data.teacherId?.toString() || '',
          scheduleTaskId: response.data.taskId?.toString() || '',
        });
      } else if (selectedSection === 'payments') {
        const response = await axios.get(`${import.meta.env.VITE_API_URL}/payments/${selectedId}`, {
          headers: { Authorization: `Bearer ${localStorage.getItem('jwtToken')}` },
        });
        setUpdateData({
          ...response.data,
          paymentId: response.data.id,
          paymentAmount: response.data.amount || 0,
          paymentDueDate: response.data.dueDate || '',
          paymentPaidDate: response.data.paidDate || '',
          paymentUserId: response.data.userId?.toString() || '',
          paymentStatus: response.data.status || 'PENDING',
        });
      }
      handleSelectIdClose();
      setUpdateModalOpen(true);
    } catch (error: any) {
      setError(`Объект с ID ${selectedId} не найден`);
      console.error(`Ошибка при загрузке ${selectedSection}:`, error.response?.data || error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateOpen = async (id: number) => {
    setLoading(true);
    try {
      if (selectedSection === 'clients') {
        const response = await axios.get(`${import.meta.env.VITE_API_URL}/users/${id}`, {
          headers: { Authorization: `Bearer ${localStorage.getItem('jwtToken')}` },
        });
        setUpdateData({
          ...response.data,
          id: response.data.id,
          role: response.data.role,
          firstName: response.data.firstName || '',
          lastName: response.data.lastName || '',
          email: response.data.email || '',
          username: response.data.username || '',
          password: '',
        });
      } else if (selectedSection === 'tasks') {
        const response = await axios.get(`${import.meta.env.VITE_API_URL}/tasks/${id}`, {
          headers: { Authorization: `Bearer ${localStorage.getItem('jwtToken')}` },
        });
        setUpdateData({
          ...response.data,
          id: response.data.id,
          taskStatus: response.data.status || 'Не выполнено',
          taskUserId: response.data.userId?.toString() || '',
          title: response.data.title || '',
          description: response.data.description || '',
          link: response.data.link || '',
        });
      } else if (selectedSection === 'schedule') {
        const response = await axios.get(`${import.meta.env.VITE_API_URL}/schedules/${id}`, {
          headers: { Authorization: `Bearer ${localStorage.getItem('jwtToken')}` },
        });
        setUpdateData({
          ...response.data,
          id: response.data.id,
          scheduleDate: response.data.date || '',
          scheduleTime: response.data.time || '',
          scheduleUserId: response.data.userId?.toString() || '',
          scheduleTeacherId: response.data.teacherId?.toString() || '',
          scheduleTaskId: response.data.taskId?.toString() || '',
        });
      } else if (selectedSection === 'payments') {
        const response = await axios.get(`${import.meta.env.VITE_API_URL}/payments/${id}`, {
          headers: { Authorization: `Bearer ${localStorage.getItem('jwtToken')}` },
        });
        setUpdateData({
          ...response.data,
          paymentId: response.data.id,
          paymentAmount: response.data.amount || 0,
          paymentDueDate: response.data.dueDate || '',
          paymentPaidDate: response.data.paidDate || '',
          paymentUserId: response.data.userId?.toString() || '',
          paymentStatus: response.data.status || 'PENDING',
        });
      }
      setUpdateModalOpen(true);
    } catch (error: any) {
      console.error('Ошибка при загрузке:', error.response?.data || error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement> | { target: { value: string; name: string } }) => {
    const { name, value } = e.target;
    setUpdateData((prev) => ({ ...prev, [name]: value }));
  };

  const handleUpdateClose = () => {
    setUpdateModalOpen(false);
    setUpdateData({
      id: null,
      firstName: '',
      lastName: '',
      email: '',
      username: '',
      password: '',
      role: 'CLIENT',
      title: '',
      description: '',
      link: '',
      taskStatus: 'Не выполнено',
      taskUserId: '',
      scheduleDate: '',
      scheduleTime: '',
      scheduleUserId: '',
      scheduleTeacherId: '',
      scheduleTaskId: '',
      paymentId: null,
      paymentAmount: 0,
      paymentDueDate: '',
      paymentPaidDate: '',
      paymentUserId: '',
      paymentStatus: 'PENDING',
    });
    setError('');
    setSuccess('');
  };

  const handleUpdateSubmit = async () => {
    setLoading(true);
    try {
      if (selectedSection === 'clients') {
        const payload: { id: number | null; firstName: string; lastName: string; email: string; username: string; password?: string; role: string } = {
          id: updateData.id,
          firstName: updateData.firstName,
          lastName: updateData.lastName,
          email: updateData.email,
          username: updateData.username,
          role: updateData.role || 'CLIENT',
          ...(updateData.password && { password: updateData.password }),
        };
        await axios.put(`${import.meta.env.VITE_API_URL}/users/${updateData.id}`, payload, {
          headers: { Authorization: `Bearer ${localStorage.getItem('jwtToken')}` },
        });
        setSuccess('Клиент обновлён успешно!');
        fetchClients();
      } else if (selectedSection === 'tasks') {
        await axios.put(`${import.meta.env.VITE_API_URL}/tasks/${updateData.id}`, {
          title: updateData.title,
          description: updateData.description,
          link: updateData.link,
          status: updateData.taskStatus,
          userId: parseInt(updateData.taskUserId),
        }, {
          headers: { Authorization: `Bearer ${localStorage.getItem('jwtToken')}` },
        });
        setSuccess('Задача обновлена успешно!');
        fetchTasks();
      } else if (selectedSection === 'schedule') {
        await axios.put(`${import.meta.env.VITE_API_URL}/schedules/${updateData.id}`, {
          date: updateData.scheduleDate,
          time: updateData.scheduleTime,
          userId: parseInt(updateData.scheduleUserId),
          teacherId: updateData.scheduleTeacherId ? parseInt(updateData.scheduleTeacherId) : null,
          taskId: parseInt(updateData.scheduleTaskId),
        }, {
          headers: { Authorization: `Bearer ${localStorage.getItem('jwtToken')}` },
        });
        setSuccess('Расписание обновлено успешно!');
        fetchSchedules();
      } else if (selectedSection === 'payments') {
        await axios.put(`${import.meta.env.VITE_API_URL}/payments/${updateData.paymentId}`, {
          amount: updateData.paymentAmount,
          dueDate: updateData.paymentDueDate,
          paidDate: updateData.paymentStatus === 'PAID' ? new Date().toISOString().split('T')[0] : updateData.paymentPaidDate || null,
          userId: parseInt(updateData.paymentUserId),
          status: updateData.paymentStatus,
        }, {
          headers: { Authorization: `Bearer ${localStorage.getItem('jwtToken')}` },
        });
        setSuccess('Платеж обновлён успешно!');
        fetchPayments();
      }
      setTimeout(() => setSuccess(''), 3000);
      handleUpdateClose();
    } catch (error: any) {
      setError(error.response?.data?.message || error.message || `Ошибка при обновлении ${selectedSection}`);
      setTimeout(() => setError(''), 3000);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteIdOpen = () => {
    setDeleteIdModalOpen(true);
    setSelectedId('');
    setError('');
  };

  const handleDeleteIdClose = () => {
    setDeleteIdModalOpen(false);
    setSelectedId('');
  };

  const handleDeleteIdSubmit = () => {
    if (!selectedId || selectedId.length === 0) {
      setError('Пожалуйста, введите ID');
      return;
    }
    setDeleteId(selectedId);
    handleDeleteIdClose();
    setDeleteConfirmOpen(true);
  };

  const handleDeleteConfirm = async () => {
    setLoading(true);
    try {
      if (selectedSection === 'clients') {
        await axios.delete(`${import.meta.env.VITE_API_URL}/users/${deleteId}`, {
          headers: { Authorization: `Bearer ${localStorage.getItem('jwtToken')}` },
        });
        setSuccess('Клиент удалён успешно!');
        fetchClients();
      } else if (selectedSection === 'tasks') {
        await axios.delete(`${import.meta.env.VITE_API_URL}/tasks/${deleteId}`, {
          headers: { Authorization: `Bearer ${localStorage.getItem('jwtToken')}` },
        });
        setSuccess('Задача удалена успешно!');
        fetchTasks();
      } else if (selectedSection === 'schedule') {
        await axios.delete(`${import.meta.env.VITE_API_URL}/schedules/${deleteId}`, {
          headers: { Authorization: `Bearer ${localStorage.getItem('jwtToken')}` },
        });
        setSuccess('Расписание удалено успешно!');
        fetchSchedules();
      } else if (selectedSection === 'payments') {
        await axios.delete(`${import.meta.env.VITE_API_URL}/payments/${deleteId}`, {
          headers: { Authorization: `Bearer ${localStorage.getItem('jwtToken')}` },
        });
        setSuccess('Платеж удалён успешно!');
        fetchPayments();
      }
      setTimeout(() => setSuccess(''), 3000);
      handleDeleteClose();
    } catch (error: any) {
      setError('Ошибка при удалении');
      setTimeout(() => setError(''), 3000);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteClose = () => {
    setDeleteConfirmOpen(false);
    setDeleteId(null);
  };

  const renderSection = () => {
    if (!selectedSection) return null;
    switch (selectedSection) {
      case 'clients':
        return (
          <Box sx={{ display: 'flex', width: '90%', maxWidth: '1400px', p: 2, mt: 2 }}>
            <Paper sx={{ width: '40%', p: 3, boxShadow: '0 4px 12px rgba(0,0,0,0.2)' }}>
              <Typography variant="h4" sx={{ mb: 3, color: '#2e7d32' }}>Клиенты</Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                <Button onClick={fetchClients} variant="contained" color="success" sx={{ width: '100%', height: '60px', boxShadow: '0 2px 4px rgba(0,0,0,0.2)' }}>
                  Просмотреть всех клиентов
                </Button>
                <Button onClick={handleCreateOpen} variant="contained" color="success" sx={{ width: '100%', height: '60px', boxShadow: '0 2px 4px rgba(0,0,0,0.2)' }}>
                  Создать клиента
                </Button>
                <Button onClick={handleSelectIdOpen} variant="contained" color="success" sx={{ width: '100%', height: '60px', boxShadow: '0 2px 4px rgba(0,0,0,0.2)' }}>
                  Обновить клиента
                </Button>
                <Button onClick={handleDeleteIdOpen} variant="contained" color="success" sx={{ width: '100%', height: '60px', boxShadow: '0 2px 4px rgba(0,0,0,0.2)' }}>
                  Удалить клиента
                </Button>
              </Box>
              <Button onClick={handleBack} variant="outlined" sx={{ mt: 4, p: 2, width: 'auto', boxShadow: '0 4px 8px rgba(0,0,255,0.3)', borderColor: '#90caf9' }}>
                Вернуться назад
              </Button>
            </Paper>
            <Box sx={{ width: '60%', p: 3 }}>
              {loading ? (
                <Typography variant="body1">Загрузка...</Typography>
              ) : (
                <DataGrid
                  rows={clients}
                  columns={[
                    { field: 'id', headerName: 'ID', width: 70 },
                    { field: 'username', headerName: 'Ник', width: 130 },
                    { field: 'firstName', headerName: 'Имя', width: 130 },
                    { field: 'lastName', headerName: 'Фамилия', width: 130 },
                    { field: 'email', headerName: 'Email', width: 200 },
                    { field: 'role', headerName: 'Роль', width: 120 },
                  ]}
                  initialState={{ pagination: { paginationModel: { pageSize: 5 } } }}
                  pageSizeOptions={[5]}
                  onRowClick={(params: GridRowParams) => handleUpdateOpen(params.row.id)}
                  sx={{
                    border: '2px solid #90caf9',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
                    '& .MuiDataGrid-cell': { fontWeight: 'bold', color: '#2e7d32' },
                    '& .MuiDataGrid-columnHeader': { fontWeight: 'bold', color: '#1565c0', backgroundColor: '#f0f4f8' },
                    flex: 1
                  }}
                />
              )}
            </Box>
          </Box>
        );
      case 'tasks':
        return (
          <Box sx={{ display: 'flex', width: '90%', maxWidth: '1400px', p: 2, mt: 2 }}>
            <Paper sx={{ width: '40%', p: 3, boxShadow: '0 4px 12px rgba(0,0,0,0.2)' }}>
              <Typography variant="h4" sx={{ mb: 3, color: '#1976d2' }}>Задачи</Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                <Button onClick={() => { fetchClients(); fetchTasks(); }} variant="contained" color="primary" sx={{ width: '100%', height: '60px', boxShadow: '0 2px 4px rgba(0,0,0,0.2)' }}>
                  Просмотреть все задачи
                </Button>
                <Button onClick={handleCreateOpen} variant="contained" color="primary" sx={{ width: '100%', height: '60px', boxShadow: '0 2px 4px rgba(0,0,0,0.2)' }}>
                  Создать задачу
                </Button>
                <Button onClick={handleSelectIdOpen} variant="contained" color="primary" sx={{ width: '100%', height: '60px', boxShadow: '0 2px 4px rgba(0,0,0,0.2)' }}>
                  Обновить задачу
                </Button>
                <Button onClick={handleDeleteIdOpen} variant="contained" color="primary" sx={{ width: '100%', height: '60px', boxShadow: '0 2px 4px rgba(0,0,0,0.2)' }}>
                  Удалить задачу
                </Button>
              </Box>
              <Button onClick={handleBack} variant="outlined" sx={{ mt: 4, p: 2, width: 'auto', boxShadow: '0 4px 8px rgba(0,0,255,0.3)', borderColor: '#90caf9' }}>
                Вернуться назад
              </Button>
            </Paper>
            <Box sx={{ width: '60%', p: 3 }}>
              {loading ? (
                <Typography variant="body1">Загрузка...</Typography>
              ) : (
                <DataGrid
                  rows={tasks.map((task) => ({ id: task.id, executor: getUserNameById(task.userId), title: task.title, description: task.description, link: task.link, status: task.status }))}
                  columns={[
                    { field: 'id', headerName: 'ID', width: 70 },
                    { field: 'executor', headerName: 'Исполнитель', width: 110 },
                    { field: 'title', headerName: 'Название', width: 200 },
                    { field: 'description', headerName: 'Описание', width: 200 },
                    { field: 'link', headerName: 'Ссылка', width: 130 },
                    { field: 'status', headerName: 'Статус', width: 130 },
                  ]}
                  initialState={{ pagination: { paginationModel: { pageSize: 5 } } }}
                  pageSizeOptions={[5]}
                  onRowClick={(params: GridRowParams) => handleUpdateOpen(params.row.id)}
                  sx={{
                    border: '2px solid #90caf9',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
                    '& .MuiDataGrid-cell': { fontWeight: 'bold', color: '#1976d2' },
                    '& .MuiDataGrid-columnHeader': { fontWeight: 'bold', color: '#1565c0', backgroundColor: '#f0f4f8' },
                    flex: 1
                  }}
                />
              )}
            </Box>
          </Box>
        );
      case 'schedule':
        return (
          <Box sx={{ display: 'flex', width: '90%', maxWidth: '1400px', p: 2, mt: 2 }}>
            <Paper sx={{ width: '40%', p: 3, boxShadow: '0 4px 12px rgba(0,0,0,0.2)' }}>
              <Typography variant="h4" sx={{ mb: 3, color: '#f9a825' }}>Расписание</Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                <Button onClick={fetchSchedules} variant="contained" color="warning" sx={{ width: '100%', height: '60px', boxShadow: '0 2px 4px rgba(0,0,0,0.2)' }}>
                  Просмотреть всё расписание
                </Button>
                <Button onClick={handleCreateOpen} variant="contained" color="warning" sx={{ width: '100%', height: '60px', boxShadow: '0 2px 4px rgba(0,0,0,0.2)' }}>
                  Создать расписание
                </Button>
                <Button onClick={handleSelectIdOpen} variant="contained" color="warning" sx={{ width: '100%', height: '60px', boxShadow: '0 2px 4px rgba(0,0,0,0.2)' }}>
                  Обновить расписание
                </Button>
                <Button onClick={handleDeleteIdOpen} variant="contained" color="warning" sx={{ width: '100%', height: '60px', boxShadow: '0 2px 4px rgba(0,0,0,0.2)' }}>
                  Удалить расписание
                </Button>
              </Box>
              <Button onClick={handleBack} variant="outlined" sx={{ mt: 4, p: 2, width: 'auto', boxShadow: '0 4px 8px rgba(0,0,255,0.3)', borderColor: '#90caf9' }}>
                Вернуться назад
              </Button>
            </Paper>
            <Box sx={{ width: '60%', p: 3 }}>
              {loading ? (
                <Typography variant="body1">Загрузка...</Typography>
              ) : (
                <DataGrid
                  rows={schedules.map((schedule) => ({
                    id: schedule.id,
                    date: schedule.date,
                    time: schedule.time,
                    client: getUserNameById(schedule.userId),
                    taskTitle: getTaskTitleById(schedule.taskId),
                    teacher: schedule.teacherId ? getUserNameById(schedule.teacherId) : 'Не назначен',
                  }))}
                  columns={[
                    { field: 'id', headerName: 'ID', width: 70 },
                    { field: 'date', headerName: 'Дата', width: 130 },
                    { field: 'time', headerName: 'Время', width: 130 },
                    { field: 'client', headerName: 'Клиенты', width: 130 },
                    { field: 'taskTitle', headerName: 'Название задачи', width: 200 },
                    { field: 'teacher', headerName: 'Учитель', width: 200 },
                  ]}
                  initialState={{ pagination: { paginationModel: { pageSize: 5 } } }}
                  pageSizeOptions={[5]}
                  onRowClick={(params: GridRowParams) => handleUpdateOpen(params.row.id)}
                  sx={{
                    border: '2px solid #90caf9',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
                    '& .MuiDataGrid-cell': { fontWeight: 'bold', color: '#f9a825' },
                    '& .MuiDataGrid-columnHeader': { fontWeight: 'bold', color: '#1565c0', backgroundColor: '#f0f4f8' },
                    flex: 1
                  }}
                />
              )}
            </Box>
          </Box>
        );
      case 'payments':
        return (
          <Box sx={{ display: 'flex', width: '90%', maxWidth: '1400px', p: 2, mt: 2 }}>
            <Paper sx={{ width: '40%', p: 3, boxShadow: '0 4px 12px rgba(0,0,0,0.2)' }}>
              <Typography variant="h4" sx={{ mb: 3, color: '#d32f2f' }}>Оплата</Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                <Button onClick={fetchPayments} variant="contained" color="error" sx={{ width: '100%', height: '60px', boxShadow: '0 2px 4px rgba(0,0,0,0.2)' }}>
                  Просмотреть все платежи
                </Button>
                <Button onClick={handleCreateOpen} variant="contained" color="error" sx={{ width: '100%', height: '60px', boxShadow: '0 2px 4px rgba(0,0,0,0.2)' }}>
                  Создать платеж
                </Button>
                <Button onClick={handleSelectIdOpen} variant="contained" color="error" sx={{ width: '100%', height: '60px', boxShadow: '0 2px 4px rgba(0,0,0,0.2)' }}>
                  Обновить платеж
                </Button>
                <Button onClick={handleDeleteIdOpen} variant="contained" color="error" sx={{ width: '100%', height: '60px', boxShadow: '0 2px 4px rgba(0,0,0,0.2)' }}>
                  Удалить платеж
                </Button>
              </Box>
              <Button onClick={handleBack} variant="outlined" sx={{ mt: 4, p: 2, width: 'auto', boxShadow: '0 4px 8px rgba(0,0,255,0.3)', borderColor: '#90caf9' }}>
                Вернуться назад
              </Button>
            </Paper>
            <Box sx={{ width: '60%', p: 3 }}>
              {loading ? (
                <Typography variant="body1">Загрузка...</Typography>
              ) : (
                <DataGrid
                  rows={payments.map((payment) => ({
                    id: payment.id,
                    client: getUserNameById(payment.userId) || 'Неизвестно',
                    amount: payment.amount ? `${payment.amount} BYN` : '0 BYN',
                    dueDate: payment.dueDate || 'Нет данных',
                    paidDate: payment.paidDate || 'Не оплачено',
                    status: payment.status || 'PENDING',
                  }))}
                  columns={[
                    { field: 'id', headerName: 'ID', width: 70 },
                    { field: 'client', headerName: 'Клиент', width: 130 },
                    { field: 'amount', headerName: 'Сумма', width: 130 },
                    { field: 'dueDate', headerName: 'Срок оплаты', width: 130 },
                    { field: 'paidDate', headerName: 'Дата оплаты', width: 130 },
                    { field: 'status', headerName: 'Статус', width: 120 },
                    {
                      field: 'isPaid',
                      headerName: 'Оплачено',
                      width: 100,
                      renderCell: (params: GridRenderCellParams) => (
                        <Checkbox
                          checked={params.row.status === 'PAID'}
                          onChange={async (e) => {
                            e.stopPropagation();
                            const paymentId = params.row.id;
                            if (!paymentId) {
                              setError('ID платежа не определён');
                              setTimeout(() => setError(''), 3000);
                              return;
                            }
                            setLoading(true);
                            try {
                              const currentPayment = payments.find((p) => p.id === paymentId);
                              if (!currentPayment) {
                                setError('Платёж не найден');
                                setTimeout(() => setError(''), 3000);
                                return;
                              }
                              const updatedPayment = {
                                amount: currentPayment.amount || 0,
                                dueDate: currentPayment.dueDate || '',
                                userId: currentPayment.userId || 0,
                                status: e.target.checked ? 'PAID' : 'PENDING',
                                paidDate: e.target.checked ? new Date().toISOString().split('T')[0] : null,
                              };
                              await axios.put(
                                `${import.meta.env.VITE_API_URL}/payments/${paymentId}`,
                                updatedPayment,
                                {
                                  headers: { Authorization: `Bearer ${localStorage.getItem('jwtToken')}` },
                                }
                              );
                              setSuccess(e.target.checked ? 'Оплата подтверждена!' : 'Платеж переведён в статус PENDING!');
                              setTimeout(() => setSuccess(''), 3000);
                              await fetchPayments();
                            } catch (error: any) {
                              setError('Ошибка при изменении статуса: ' + (error.response?.data?.message || error.message));
                              setTimeout(() => setError(''), 3000);
                            } finally {
                              setLoading(false);
                            }
                          }}
                          color="error"
                          disabled={!params.row.id || loading}
                        />
                      ),
                    },
                  ]}
                  initialState={{ pagination: { paginationModel: { pageSize: 5 } } }}
                  pageSizeOptions={[5]}
                  onCellClick={(params: GridCellParams) => {
                    if (params.field !== 'isPaid') {
                      handleUpdateOpen(params.row.id);
                    }
                  }}
                  sx={{
                    border: '2px solid #90caf9',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
                    '& .MuiDataGrid-cell': { fontWeight: 'bold', color: '#d32f2f' },
                    '& .MuiDataGrid-columnHeader': { fontWeight: 'bold', color: '#1565c0', backgroundColor: '#f0f4f8' },
                    flex: 1
                  }}
                />
              )}
              {error && <Alert severity="error" sx={{ mt: 2 }}>{error}</Alert>}
              {success && <Alert severity="success" sx={{ mt: 2 }}>{success}</Alert>}
            </Box>
          </Box>
        );
      default:
        return null;
    }
  };

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'flex-start',
        height: '100vh',
        width: '100vw',
        backgroundImage: `url(${britishFlag})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
        backgroundColor: 'rgba(240, 244, 248, 0.7)',
      }}
    >
      <Typography variant="h3" sx={{ color: '#1565c0', textShadow: '1px 1px 2px rgba(0,0,0,0.1)', mt: 2 }}>
        Панель администратора Зои
      </Typography>
      <Typography variant="h6" sx={{ color: '#444', fontStyle: 'italic', mb: 4 }}>
        Добро пожаловать! Управляйте клиентами, платежами, расписанием и задачами.
      </Typography>
      {!selectedSection && (
        <Box sx={{ width: '60%', display: 'flex', flexDirection: 'column', gap: 3 }}>
          <Button onClick={() => handleSectionClick('clients')} variant="outlined" sx={{ py: 2, borderColor: '#90caf9', boxShadow: '0 4px 8px rgba(0,0,255,0.2)', color: '#2e7d32', fontWeight: 'bold', fontSize: '1.1rem' }}>
            Клиенты
          </Button>
          <Button onClick={() => handleSectionClick('tasks')} variant="outlined" sx={{ py: 2, borderColor: '#90caf9', boxShadow: '0 4px 8px rgba(0,0,255,0.2)', color: '#1976d2', fontWeight: 'bold', fontSize: '1.1rem' }}>
            Задачи
          </Button>
          <Button onClick={() => handleSectionClick('schedule')} variant="outlined" sx={{ py: 2, borderColor: '#90caf9', boxShadow: '0 4px 8px rgba(0,0,255,0.2)', color: '#f9a825', fontWeight: 'bold', fontSize: '1.1rem' }}>
            Расписание
          </Button>
          <Button onClick={() => handleSectionClick('payments')} variant="outlined" sx={{ py: 2, borderColor: '#90caf9', boxShadow: '0 4px 8px rgba(0,0,255,0.2)', color: '#d32f2f', fontWeight: 'bold', fontSize: '1.1rem' }}>
            Оплата
          </Button>
        </Box>
      )}
      {renderSection()}
      <Dialog open={createModalOpen} onClose={handleCreateClose}>
        <DialogTitle>Создать {selectedSection === 'clients' ? 'клиента' : selectedSection === 'tasks' ? 'задачу' : selectedSection === 'schedule' ? 'расписание' : 'платеж'}</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
            {selectedSection === 'clients' && (
              <>
                <TextField name="firstName" label="Имя" type="text" fullWidth value={createData.firstName} onChange={handleCreateChange} required />
                <TextField name="lastName" label="Фамилия" type="text" fullWidth value={createData.lastName} onChange={handleCreateChange} required />
                <TextField name="email" label="Email" type="email" fullWidth value={createData.email} onChange={handleCreateChange} required />
                <TextField name="username" label="Ник" type="text" fullWidth value={createData.username} onChange={handleCreateChange} required />
                <TextField name="password" label="Пароль" type="password" fullWidth value={createData.password} onChange={handleCreateChange} required />
                <TextField name="amount" label="Сумма оплаты (BYN)" type="number" fullWidth value={createData.amount} onChange={handleCreateChange} required />
              </>
            )}
            {selectedSection === 'tasks' && (
              <>
                <TextField name="title" label="Название" type="text" fullWidth value={createData.title} onChange={handleCreateChange} required />
                <TextField name="description" label="Описание" type="text" fullWidth value={createData.description} onChange={handleCreateChange} />
                <TextField name="link" label="Ссылка" type="text" fullWidth value={createData.link} onChange={handleCreateChange} />
                <Select name="status" label="Статус" value={createData.status} onChange={handleCreateChange} fullWidth required>
                  <MenuItem value="Не выполнено">Не выполнено</MenuItem>
                  <MenuItem value="Выполнено">Выполнено</MenuItem>
                </Select>
                <TextField name="userId" label="ID пользователя" type="number" fullWidth value={createData.userId} onChange={handleCreateChange} required />
              </>
            )}
            {selectedSection === 'schedule' && (
              <>
                <TextField name="date" label="Дата" type="date" fullWidth value={createData.date} onChange={handleCreateChange} required InputLabelProps={{ shrink: true }} />
                <TextField name="time" label="Время" type="time" fullWidth value={createData.time} onChange={handleCreateChange} required InputLabelProps={{ shrink: true }} />
                <TextField name="userId" label="ID пользователя" type="number" fullWidth value={createData.userId} onChange={handleCreateChange} required />
                <TextField name="teacherId" label="ID учителя" type="number" fullWidth value={createData.teacherId} onChange={handleCreateChange} />
                <TextField name="taskId" label="ID задачи" type="number" fullWidth value={createData.taskId} onChange={handleCreateChange} required />
              </>
            )}
            {selectedSection === 'payments' && (
              <>
                <TextField name="paymentAmount" label="Сумма (BYN)" type="number" fullWidth value={createData.paymentAmount} onChange={handleCreateChange} required />
                <TextField name="dueDate" label="Срок оплаты" type="date" fullWidth value={createData.dueDate} onChange={handleCreateChange} required InputLabelProps={{ shrink: true }} />
                <TextField name="paymentUserId" label="ID клиента" type="number" fullWidth value={createData.paymentUserId} onChange={handleCreateChange} required />
                <Select name="paymentStatus" label="Статус" value={createData.paymentStatus} onChange={handleCreateChange} fullWidth required>
                  <MenuItem value="PENDING">PENDING</MenuItem>
                  <MenuItem value="PAID">PAID</MenuItem>
                </Select>
              </>
            )}
            {error && <Alert severity="error">{error}</Alert>}
            {success && <Alert severity="success">{success}</Alert>}
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCreateClose} color="secondary">Отмена</Button>
          <Button onClick={handleCreateSubmit} color="primary" disabled={loading}>Создать</Button>
        </DialogActions>
      </Dialog>
      <Dialog open={selectIdModalOpen} onClose={handleSelectIdClose}>
        <DialogTitle>Введите ID для обновления</DialogTitle>
        <DialogContent>
          <TextField
            label="ID"
            type="text"
            fullWidth
            value={selectedId}
            onChange={(e) => setSelectedId(e.target.value)}
            sx={{ mt: 1 }}
          />
          {error && <Alert severity="error" sx={{ mt: 2 }}>{error}</Alert>}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleSelectIdClose} color="secondary">Отмена</Button>
          <Button onClick={handleSelectIdSubmit} color="primary" disabled={loading}>Подтвердить</Button>
        </DialogActions>
      </Dialog>
      <Dialog open={updateModalOpen} onClose={handleUpdateClose}>
        <DialogTitle>Обновить {selectedSection === 'clients' ? 'клиента' : selectedSection === 'tasks' ? 'задачу' : selectedSection === 'schedule' ? 'расписание' : 'платеж'}</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
            {selectedSection === 'clients' && (
              <>
                <TextField name="firstName" label="Имя" type="text" fullWidth value={updateData.firstName} onChange={handleUpdateChange} required />
                <TextField name="lastName" label="Фамилия" type="text" fullWidth value={updateData.lastName} onChange={handleUpdateChange} required />
                <TextField name="email" label="Email" type="email" fullWidth value={updateData.email} onChange={handleUpdateChange} required />
                <TextField name="username" label="Ник" type="text" fullWidth value={updateData.username} onChange={handleUpdateChange} required />
                <TextField name="password" label="Пароль (оставьте пустым, чтобы не менять)" type="password" fullWidth value={updateData.password} onChange={handleUpdateChange} />
                <Select name="role" label="Роль" value={updateData.role} onChange={handleUpdateChange} fullWidth required>
                  <MenuItem value="CLIENT">Клиент</MenuItem>
                  <MenuItem value="ADMIN">Администратор</MenuItem>
                </Select>
              </>
            )}
            {selectedSection === 'tasks' && (
              <>
                <TextField name="title" label="Название" type="text" fullWidth value={updateData.title} onChange={handleUpdateChange} required />
                <TextField name="description" label="Описание" type="text" fullWidth value={updateData.description} onChange={handleUpdateChange} />
                <TextField name="link" label="Ссылка" type="text" fullWidth value={updateData.link} onChange={handleUpdateChange} />
                <Select name="taskStatus" label="Статус" value={updateData.taskStatus} onChange={handleUpdateChange} fullWidth required>
                  <MenuItem value="Не выполнено">Не выполнено</MenuItem>
                  <MenuItem value="Выполнено">Выполнено</MenuItem>
                </Select>
                <TextField name="taskUserId" label="ID пользователя" type="number" fullWidth value={updateData.taskUserId} onChange={handleUpdateChange} required />
              </>
            )}
            {selectedSection === 'schedule' && (
              <>
                <TextField name="scheduleDate" label="Дата" type="date" fullWidth value={updateData.scheduleDate} onChange={handleUpdateChange} required InputLabelProps={{ shrink: true }} />
                <TextField name="scheduleTime" label="Время" type="time" fullWidth value={updateData.scheduleTime} onChange={handleUpdateChange} required InputLabelProps={{ shrink: true }} />
                <TextField name="scheduleUserId" label="ID пользователя" type="number" fullWidth value={updateData.scheduleUserId} onChange={handleUpdateChange} required />
                <TextField name="scheduleTeacherId" label="ID учителя" type="number" fullWidth value={updateData.scheduleTeacherId} onChange={handleUpdateChange} />
                <TextField name="scheduleTaskId" label="ID задачи" type="number" fullWidth value={updateData.scheduleTaskId} onChange={handleUpdateChange} required />
              </>
            )}
            {selectedSection === 'payments' && (
              <>
                <TextField name="paymentAmount" label="Сумма (BYN)" type="number" fullWidth value={updateData.paymentAmount} onChange={handleUpdateChange} required />
                <TextField name="paymentDueDate" label="Срок оплаты" type="date" fullWidth value={updateData.paymentDueDate} onChange={handleUpdateChange} required InputLabelProps={{ shrink: true }} />
                <TextField name="paymentPaidDate" label="Дата оплаты" type="date" fullWidth value={updateData.paymentPaidDate} onChange={handleUpdateChange} InputLabelProps={{ shrink: true }} />
                <TextField name="paymentUserId" label="ID клиента" type="number" fullWidth value={updateData.paymentUserId} onChange={handleUpdateChange} required />
                <Select name="paymentStatus" label="Статус" value={updateData.paymentStatus} onChange={handleUpdateChange} fullWidth required>
                  <MenuItem value="PENDING">PENDING</MenuItem>
                  <MenuItem value="PAID">PAID</MenuItem>
                </Select>
              </>
            )}
            {error && <Alert severity="error">{error}</Alert>}
            {success && <Alert severity="success">{success}</Alert>}
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleUpdateClose} color="secondary">Отмена</Button>
          <Button onClick={handleUpdateSubmit} color="primary" disabled={loading}>Обновить</Button>
        </DialogActions>
      </Dialog>
      <Dialog open={deleteIdModalOpen} onClose={handleDeleteIdClose}>
        <DialogTitle>Введите ID для удаления</DialogTitle>
        <DialogContent>
          <TextField
            label="ID"
            type="text"
            fullWidth
            value={selectedId}
            onChange={(e) => setSelectedId(e.target.value)}
            sx={{ mt: 1 }}
          />
          {error && <Alert severity="error" sx={{ mt: 2 }}>{error}</Alert>}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleDeleteIdClose} color="secondary">Отмена</Button>
          <Button onClick={handleDeleteIdSubmit} color="primary" disabled={loading}>Подтвердить</Button>
        </DialogActions>
      </Dialog>
      <Dialog open={deleteConfirmOpen} onClose={handleDeleteClose}>
        <DialogTitle>Подтверждение удаления</DialogTitle>
        <DialogContent>
          <Typography>Вы уверены, что хотите удалить объект с ID {deleteId}?</Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleDeleteClose} color="secondary">Отмена</Button>
          <Button onClick={handleDeleteConfirm} color="error" disabled={loading}>Удалить</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default ZoyaAdmin;