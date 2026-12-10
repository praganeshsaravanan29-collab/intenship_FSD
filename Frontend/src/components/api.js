import axios from "axios";

const Api = axios.create({
  baseURL:
    import.meta.env.VITE_API_URL ||
    (window.location.hostname === "localhost"
      ? "http://localhost:5001"
      : "https://intenship-fsd-7crl.vercel.app")
});

export default Api;
