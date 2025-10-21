import React, { useState } from 'react';
import { TextField, Button, Box, Alert } from '@mui/material';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import zoyaLogo from '../assets/zoya-logo.png';
import { jwtDecode } from 'jwt-decode';

const Login: React.FC = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const navigate = useNavigate();

  const handleLogin = async () => {
    try {
      const response = await axios.post(`${import.meta.env.VITE_API_URL}/login`, {
        username,
        password,
      });
      const token = response.data.token;
      console.log('Token:', token);

      // Декодируем токен для получения роли и id
      const decodedToken: any = jwtDecode(token);
      const role = decodedToken.role || 'ROLE_CLIENT'; // По умолчанию ROLE_CLIENT
      const userId = decodedToken.id;

      localStorage.setItem('jwtToken', token);
      localStorage.setItem('userId', userId); // Сохраняем userId

      setSuccess('Вход выполнен успешно! Токен сохранён.');
      setError('');
      setTimeout(() => {
        setSuccess('');
        if (role === 'ROLE_ADMIN') {
          navigate('/zoya-admin'); // Перенаправление для админа (Зои)
        } else {
          navigate('/client-dashboard'); // Перенаправление для клиента
        }
      }, 2000); // Ждём 2 секунды
    } catch (err) {
      setError('Неверное имя пользователя или пароль');
      setSuccess('');
    }
  };

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100vh',
        width: '100vw',
        backgroundImage: `url(${zoyaLogo})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
        backgroundColor: 'rgba(0, 0, 0, 0.3)',
      }}
    >
      <Box
        sx={{
          width: '400px',
          padding: '30px',
          backgroundColor: 'rgba(255, 255, 255, 0.9)',
          border: '2px solid #ccc',
          borderRadius: '12px',
          boxShadow: '0 6px 12px rgba(0,0,0,0.15)',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-around',
        }}
      >
        <h2
          style={{
            textAlign: 'center',
            marginBottom: '0',
            color: '#666',
            textShadow: '1px 1px 2px rgba(0,0,0,0.1)',
          }}
        >
          Вход в Zoya's English Planet
        </h2>
        <TextField
          label="Имя пользователя"
          variant="outlined"
          margin="normal"
          fullWidth
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />
        <TextField
          label="Пароль"
          type="password"
          variant="outlined"
          margin="normal"
          fullWidth
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        {error && <Alert severity="error">{error}</Alert>}
        {success && <Alert severity="success">{success}</Alert>}
        <Button variant="contained" color="primary" sx={{ width: '100%' }} onClick={handleLogin}>
          Войти
        </Button>
      </Box>
    </Box>
  );
};

export default Login;