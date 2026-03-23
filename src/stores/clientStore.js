import { defineStore } from "pinia"
import clientesApi from "@/services/clientesApi"

export const useClienteStore = defineStore("clientes", {

  state: () => ({
    clients: [],
    loaded: false
  }),

  actions: {

    async fetchClientes(force = false) {

    if (this.clients.length > 0 && !force) return
    const data = await clientesApi.getClientes()
    this.clients = data

    },

    async createCliente(data) {

      const newCliente = await clientesApi.createCliente(data)

      this.clients.push(newCliente)
    },

    async updateCliente(id, data) {

      const updated = await clientesApi.updateCliente(id, data)

      const index = this.clients.findIndex(c => c.id === id)

      if (index !== -1) this.clients[index] = updated
    },

    async deleteCliente(id) {

      await clientesApi.deleteCliente(id)

      this.clients = this.clients.filter(c => c.id !== id)
    }

  }

})