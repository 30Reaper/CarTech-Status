import api from "./axios";

export const getCars = async () => {
  const res = await api.get("/cars");
  return res.data;
};

export const addCar = async (car) => {
  const res = await api.post("/cars", car);
  return res.data;
};

export const deleteCar = async (id) => {
  const res = await api.delete(`/cars/${id}`);
  return res.data;
};

export const getAllCars = async () => {
  const res = await api.get("/cars/all");
  return res.data;
};
