import axios from "axios"
import router from "@/router"

const api = axios.create({
  baseURL: "http://127.0.0.1:8001",
  headers: {
    "Content-Type": "application/json"
  }
})

/*
INTERCEPTOR REQUEST
Agrega el token a cada request
*/
api.interceptors.request.use(
  (config) => {

    const token = localStorage.getItem("token")

    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }

    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

/*
INTERCEPTOR RESPONSE
Detecta token expirado
*/
api.interceptors.response.use(
  (response) => {
    return response
  },
  (error) => {

    if (error.response && error.response.status === 401) {

      // eliminar token
      localStorage.removeItem("token")

      // redirigir al login
      router.push("/login")

    }

    return Promise.reject(error)
  }
)

export default api