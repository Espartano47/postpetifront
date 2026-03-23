import api from "./api"

export const getUsers = () => {
  return api.get("/usuarios")
}

export const createUser = (data) => {
  return api.post("/usuarios", data)
}

export const updateUser = (id, data) => {
  return api.put(`/usuarios/${id}`, data)
}

export const deleteUser = (id) => {
  return api.delete(`/usuarios/${id}`)
}