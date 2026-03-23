import api from "./api"

export const createVenta = (data) => {
  return api.post("/ventas", data)
}

export const getSales = async (page = 1, limit = 10, search = '') => {
  return await api.get("/ventas/historial", {
    params: { page, limit, search }
  })
}