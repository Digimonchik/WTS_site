import axios from "axios";

// const API_URL = "http://localhost:5000/server";
const API_URL = `https://w-ts.com.ua/server`;

const api = axios.create({
  withCredentials: true,
  //   baseURL: process.env.REACT_APP_API_URL,
  baseURL: API_URL,
});

// api.interceptors.request.use((config) => {
//   const token = localStorage.getItem('token');
//   if (token) {
//     config.headers.Authorization = `Bearer ${token}`;
//   }
//   return config;

// }, (error) => {
//   return Promise.reject(error);
// });

export default api;
