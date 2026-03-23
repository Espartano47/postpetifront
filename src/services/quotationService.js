import api from "./api"

export const getQuotations = () => api.get("/quotations")

export const getQuotation = (id) => 
  api.get(`/quotations/${id}`)

export const createQuotation = (data) => 
  api.post("/quotations", data)

export const updateQuotation = (id, data) => 
  api.put(`/quotations/${id}`, data)

export const deleteQuotation = (id) => 
  api.delete(`/quotations/${id}`)