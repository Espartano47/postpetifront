<template>
  <CRow>
    <CCol :xs="12">
      <CCard class="mb-4 shadow-sm border-0">
        <CCardHeader class="bg-white border-0 py-3">
          <div class="d-flex justify-content-between align-items-center">
            <div>
              <h5 class="mb-0 fw-bold text-dark">Directorio de Clientes</h5>
              <small class="text-muted">Gestiona la información y contacto de tus clientes</small>
            </div>

            <CButton color="primary" class="shadow-sm d-flex align-items-center" @click="openModal">
              <CIcon icon="cil-user-follow" class="me-2" />
              Nuevo Cliente
            </CButton>
          </div>
        </CCardHeader>

        <CCardBody>
          <div class="row mb-4">
          <CCol md="6" lg="5">
            <CInputGroup class="shadow-sm rounded">
              
              <CInputGroupText class="bg-white border-end-0">
                <CIcon icon="cilMagnifyingGlass" />
              </CInputGroupText>

              <CFormInput
                v-model="search"
                placeholder="Buscar por nombre, email o teléfono..."
                class="border-start-0 py-2 shadow-none"
              />

              <CButton color="light" @click="refreshClientes">
                <CIcon icon="cilReload" class="me-2"/>
                Refrescar
              </CButton>

            </CInputGroup>
          </CCol>
        </div>

          <div class="table-responsive">
            <CTable align="middle" class="mb-0 border hover" hover>
              <CTableHead color="light">
                <CTableRow>
                  <CTableHeaderCell class="ps-4">Cliente</CTableHeaderCell>
                  <CTableHeaderCell>Contacto</CTableHeaderCell>
                  <CTableHeaderCell class="text-center">Estado</CTableHeaderCell>
                  <CTableHeaderCell class="text-end pe-4">Acciones</CTableHeaderCell>
                </CTableRow>
              </CTableHead>
              <CTableBody>
                <CTableRow v-for="client in filteredClients" :key="client.id" class="align-middle">
                  <CTableDataCell class="ps-4">
                    <div class="d-flex align-items-center">
                      <div class="client-avatar me-3 shadow-sm">
                        {{ client.name.charAt(0) }}
                      </div>
                      <div>
                        <div class="fw-bold text-dark">{{ client.name }}</div>
                        <small class="text-muted">ID: #CL-{{ client.id }}</small>
                      </div>
                    </div>
                  </CTableDataCell>

                  <CTableDataCell>
                    <div class="d-flex flex-column">
                      <span class="small d-flex align-items-center">
                        <CIcon icon="cil-envelope-closed" size="sm" class="me-2 text-muted" />
                        {{ client.email }}
                      </span>
                      <span class="small d-flex align-items-center mt-1">
                        <CIcon icon="cil-phone" size="sm" class="me-2 text-muted" />
                        {{ client.phone }}
                      </span>
                    </div>
                  </CTableDataCell>

                  <CTableDataCell class="text-center">
                    <CBadge color="success-10" class="text-success border border-success px-2 py-1">
                      Activo
                    </CBadge>
                  </CTableDataCell>

                  <CTableDataCell class="text-end pe-4">
                    <CDropdown variant="btn-group">
                      <CButton color="light" size="sm" class="border shadow-sm" @click="editClient(client)">
                        <CIcon icon="cil-pencil" class="text-warning" />
                      </CButton>
                      <CButton color="light" size="sm" class="border shadow-sm" @click="deleteClient(client.id)">
                        <CIcon icon="cilTrash" class="text-danger" />
                      </CButton>
                    </CDropdown>
                  </CTableDataCell>
                </CTableRow>
              </CTableBody>
            </CTable>
          </div>
          
          <div v-if="filteredClients.length === 0" class="text-center py-5">
            <CIcon icon="cil-address-book" size="custom-size" :height="64" class="text-muted opacity-25" />
            <p class="mt-3 text-muted">No se encontraron clientes que coincidan con la búsqueda.</p>
          </div>
        </CCardBody>
      </CCard>
    </CCol>

<ClientModal
  :visible="showModal"
  :client="selectedClient"
  :editing="editing"
  @close="showModal=false"
  @save="saveClient"
/>
  </CRow>
</template>

<script setup>
import { cilReload } from '@coreui/icons'
import { ref, computed, onMounted } from 'vue'
import { useClienteStore } from '@/stores/clientStore'
import { toast } from 'vue3-toastify'
import ClientModal from '@/views/clientes/ClientModal.vue'

const clienteStore = useClienteStore()
const selectedClient = ref(null)



function openModal() {

  editing.value = false
  selectedClient.value = null
  showModal.value = true

}
function editClient(client) {

  editing.value = true
  selectedClient.value = client
  showModal.value = true
}

const search = ref('')
const showModal = ref(false)
const editing = ref(false)

const form = ref({
  id: null,
  name: '',
  phone: '',
  email: ''
})

const filteredClients = computed(() =>
  clienteStore.clients.filter(c =>
    c.name?.toLowerCase().includes(search.value.toLowerCase())
  )
)

onMounted(() => {
  clienteStore.fetchClientes()
})

async function refreshClientes() {
  await clienteStore.fetchClientes(true)
}

async function saveClient(data) {

  if (editing.value) {

    await clienteStore.updateCliente(data.id, data)
    toast.info("Cliente actualizado")
    refreshClientes()

  } else {

    await clienteStore.createCliente(data)
    toast.success("Cliente guardado")
    refreshClientes()
  }

  showModal.value = false
}

async function deleteClient(id) {

  if (!confirm("Eliminar cliente?")) return

  await clienteStore.deleteCliente(id)
  toast.success("Cliente eliminado")

}

</script>


<style scoped>
.client-avatar {
  width: 42px;
  height: 42px;
  background: linear-gradient(135deg, var(--cui-primary), #6f42c1);
  color: white;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  font-size: 1.1rem;
}

.table thead th {
  font-size: 0.85rem;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  font-weight: 700;
  color: #6a7a8c;
}

.success-10 {
  background-color: rgba(46, 184, 92, 0.1);
}

.shadow-sm {
  box-shadow: 0 .125rem .25rem rgba(0,0,0,.075)!important;
}

/* Transición suave para filas */
.table tbody tr {
  transition: background-color 0.2s ease;
}

.table-responsive {
  border-radius: 8px;
  overflow: hidden;
}
</style>