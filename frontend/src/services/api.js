import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:8000',
});

export const resetScenario = async (payload) => {
  const response = await api.post('/reset', payload || { task_id: "easy" });
  return response.data;
};

export const runStep = async () => {
  const response = await api.post('/step', { action: "" });
  return response.data;
};

export const getState = async () => {
  const response = await api.get('/state');
  return response.data;
};
