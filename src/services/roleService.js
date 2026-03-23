import api from "./api"

export const getRoles = () => {
  return api.get("/roles")
}

export const createRole = (data) => {
  return api.post("/roles", data)
}

export const updateRole = (id, data) => {
  return api.put(`/roles/${id}`, data)
}

export const deleteRole = (id) => {
  return api.delete(`/roles/${id}`)
}

export const getPermissions = () => {
  return api.get("/permissions")  // Trae todos los permisos desde la tabla permissions
}