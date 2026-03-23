import api from "./api"

export const getProducts = () => {
  return api.get("/productos")
}

export async function updateProduct(id, data, isMultipart = false) {
  const config = {}
  if (isMultipart) {
    // Es mejor dejar que Axios asigne el Content-Type automáticamente 
    // al detectar el objeto FormData, o borrar el header manual.
    config.headers = { "Content-Type": "multipart/form-data" }
  }

  return api.put(`/productos/${id}`, data, config)
}

export async function createProduct(data, isMultipart = false) {
  const config = {}
  if (isMultipart) {
    config.headers = { "Content-Type": "multipart/form-data" }
  }

  return api.post(`/productos`, data, config)
}

export const deleteProduct = (id) => {
  return api.delete(`/productos/${id}`)
}