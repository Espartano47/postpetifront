import api from "./api"

export const getSettings = () => api.get("/settings")
export const createSettings = (formData) => api.post("/settings", formData, {
  headers: { "Content-Type": "multipart/form-data" }
})
export const updateSettings = (formData) => api.put("/settings", formData, {
  headers: { "Content-Type": "multipart/form-data" }
})