import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// STUDENTS
export const getStudents = () => api.get('/students');
export const getStudentById = (id) => api.get(`/students/${id}`);
export const createStudent = (data) => api.post('/students', data);
export const updateStudent = (id, data) => api.put(`/students/${id}`, data);
export const deleteStudent = (id) => api.delete(`/students/${id}`);

// GROUPS
export const getGroups = () => api.get('/groups');
export const getGroup = (name) => api.get(`/groups/name/${encodeURIComponent(name)}`);
export const getGroupById = (id) => api.get(`/groups/by-id/${id}`);
export const createGroup = (data) => api.post('/groups', data);
export const updateGroup = (id, data) => api.put(`/groups/${id}`, data);
export const deleteGroup = (id) => api.delete(`/groups/${id}`);

// ATTENDANCE
export const getAttendance = (params) => api.get('/attendance', { params });
export const getDailyAttendance = (date) => api.get(`/attendance/daily/${date}`);
export const markAttendance = (data) => api.post('/attendance', data);

// PAYMENTS
export const getPayments = (params) => api.get('/payments', { params });
export const getPaymentsByStudent = (studentId) => 
  api.get(`/payments/student/${studentId}`);
export const createPayment = (data) => api.post('/payments', data);

// STATISTICS
export const getStatistics = (startDate, endDate) => 
  api.get(`/statistics?startDate=${startDate}&endDate=${endDate}`);

export default api;
