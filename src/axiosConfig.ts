import axios from 'axios';
import { useNavigate } from 'react-router-dom';

// Получаем тип navigate из useNavigate
type NavigateFunction = ReturnType<typeof useNavigate>;

export const setupAxiosInterceptors = (navigate: NavigateFunction) => {
  axios.interceptors.response.use(
    (response) => response,
    (error) => {
      if (error.response && (error.response.status === 401 || error.response.status === 403)) {
        localStorage.removeItem('jwtToken');
        localStorage.removeItem('userId');
        navigate('/');
      }
      return Promise.reject(error);
    }
  );
};