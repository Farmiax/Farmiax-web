
import axios from 'axios';

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  'https://farmiax-web-backend.onrender.com/api/v1';

const api = axios.create({
  baseURL: API_BASE_URL,
  validateStatus: (status) => status >= 200 && status < 400,
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('farmiax_access_token');

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    // Let the browser/Axios set multipart Content-Type and boundary
    if (config.data instanceof FormData) {
      config.headers.delete?.('Content-Type');
      config.headers.delete?.('content-type');

      if (config.headers.set) {
        config.headers.set('Content-Type', undefined);
      }
    }

    console.log('API REQUEST:', {
      method: config.method,
      url: `${config.baseURL}${config.url}`,
      isFormData: config.data instanceof FormData,
      contentType: config.headers.get?.('Content-Type'),
    });

    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor
api.interceptors.response.use(
  (response) => {
    console.log('API RESPONSE:', response.status, response.config.url);
    return response;
  },
  async (error) => {
    const originalRequest = error.config;

    console.error('API ERROR:', {
      url: originalRequest?.url,
      status: error.response?.status,
      message: error.message,
      response: error.response?.data,
    });

    if (
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry
    ) {
      originalRequest._retry = true;

      try {
        const refreshToken = localStorage.getItem('farmiax_refresh_token');

        if (!refreshToken) {
          localStorage.removeItem('farmiax_access_token');
          localStorage.removeItem('farmiax_refresh_token');
          localStorage.removeItem('farmiax_user');
          window.location.href = '/';
          return Promise.reject(error);
        }

        const res = await axios.post(
          `${API_BASE_URL}/users/refresh_token`,
          { refreshToken }
        );

        if (res.data?.data?.accessToken) {
          localStorage.setItem(
            'farmiax_access_token',
            res.data.data.accessToken
          );

          if (res.data.data.refreshToken) {
            localStorage.setItem(
              'farmiax_refresh_token',
              res.data.data.refreshToken
            );
          }

          originalRequest.headers.Authorization =
            `Bearer ${res.data.data.accessToken}`;

          return api(originalRequest);
        }
      } catch (refreshError) {
        localStorage.removeItem('farmiax_access_token');
        localStorage.removeItem('farmiax_refresh_token');
        localStorage.removeItem('farmiax_user');
        window.location.href = '/';
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default api;
