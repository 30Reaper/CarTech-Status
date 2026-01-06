import api from "./axios";
import { jwtDecode } from "jwt-decode";

export const register = (payload) => api.post("/auth/register", payload);

export const login = async (email, password) => {
  const res = await api.post("/auth/login", { email, password });
  const token = res.data.token;

  localStorage.setItem("token", token);

  const decoded = jwtDecode(token);

  return {
    id: decoded[
      "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier"
    ],
    email:
      decoded[
        "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress"
      ],
    role: decoded[
      "http://schemas.microsoft.com/ws/2008/06/identity/claims/role"
    ],
  };
};
