import api from "./axios";

export const getMaintenance = async (carId) => {
  const res = await api.get(`/maintenance/${carId}`);
  return res.data;
};

export const addMaintenance = async (carId, record) => {
  const res = await api.post(`/maintenance/${carId}`, record);
  return res.data;
};
export const deleteMaintenance = (id) => api.delete(`/maintenance/${id}`);

export const updateMaintenance = (id, patch) =>
  api.patch(`/maintenance/${id}`, patch);

export const getMaintenanceRequests = async () => {
  const res = await api.get(`/maintenance/requests`);
  return res.data;
};
