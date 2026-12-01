
import axios from "axios";

const API = axios.create({
  baseURL: "https://motobond-inventory-api.onrender.com/api",
  headers: {
    "Content-Type": "application/json"
  }
});

export default API;
