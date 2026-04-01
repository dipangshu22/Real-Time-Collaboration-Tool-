import axios from "axios";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

export const API_ROOT = `${BACKEND_URL}/api`;
export const WS_ROOT = BACKEND_URL.replace(/^http/, "ws");

export const createRoom = async (roomId) => {
  const payload = roomId ? { room_id: roomId } : {};
  const response = await axios.post(`${API_ROOT}/rooms`, payload);
  return response.data;
};

export const fetchRoomSnapshot = async (roomId) => {
  const response = await axios.get(`${API_ROOT}/rooms/${roomId}`);
  return response.data;
};
