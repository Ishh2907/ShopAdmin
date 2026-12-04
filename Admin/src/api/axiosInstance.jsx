import axios from "axios";


const api = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL,
    timeout: 10000, // Set a timeout of 10 seconds (adjust as needed)
});

export default api;