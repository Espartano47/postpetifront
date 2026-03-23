<template>
  <CRow>
    <CCol :xs="12">
      <CCard class="mb-4 border-0 shadow-sm">
        <CCardHeader class="bg-white border-0 py-3">
          <div class="d-flex justify-content-between align-items-center">
            <div>
              <h5 class="mb-0 fw-bold text-dark">Control de Usuarios</h5>
              <small class="text-muted">Administra permisos, accesos y perfiles del sistema</small>
            </div>
            <CButton color="dark" class="shadow-sm d-flex align-items-center" @click="openModal">
              <CIcon icon="cil-user-plus" class="me-2" />
              Nuevo Usuario
            </CButton>
          </div>
        </CCardHeader>

        <CCardBody>
          <div class="row mb-4">
            <CCol md="5">
              <CInputGroup class="shadow-sm rounded-3 overflow-hidden">
                <CInputGroupText class="bg-white border-end-0">
                  <CIcon icon="cil-magnifying-glass" />
                </CInputGroupText>
                <CFormInput
                  v-model="search"
                  placeholder="Buscar por nombre, usuario o email..."
                  class="border-start-0 py-2 shadow-none"
                />
              </CInputGroup>
            </CCol>
          </div>

          <div class="table-responsive rounded-3">
            <CTable align="middle" class="mb-0 border" hover>
              <CTableHead color="light">
                <CTableRow>
                  <CTableHeaderCell class="ps-4">Perfil</CTableHeaderCell>
                  <CTableHeaderCell>Cuenta</CTableHeaderCell>
                  <CTableHeaderCell>Rol</CTableHeaderCell>
                  <CTableHeaderCell class="text-center">Estado</CTableHeaderCell>
                  <CTableHeaderCell class="text-end pe-4">Acciones</CTableHeaderCell>
                </CTableRow>
              </CTableHead>
              <CTableBody>
                <CTableRow v-for="user in filteredUsers" :key="user.id">
                  <CTableDataCell class="ps-4">
                    <div class="d-flex align-items-center">
                      <CAvatar color="secondary" text-color="white" class="me-3 fw-bold shadow-sm">
                        {{ user.Nombre.charAt(0) }}
                      </CAvatar>
                      <div>
                        <div class="fw-bold text-dark">{{ user.Nombre }}</div>
                        <div class="small text-muted">{{ user.Correo }}</div>
                      </div>
                    </div>
                  </CTableDataCell>

                  <CTableDataCell>
                    <code class="text-primary fw-bold">@{{ user.username }}</code>
                  </CTableDataCell>

                  <CTableDataCell>
                    <CBadge :color="getRoleColor(user.role)" shape="rounded-pill" class="px-3">
                      {{ user.role }}
                    </CBadge>
                  </CTableDataCell>

                  <CTableDataCell class="text-center">
                    <div :class="user.estado === 'Activo' ? 'status-active' : 'status-inactive'">
                      {{ user.estado || 'Activo' }}
                    </div>
                  </CTableDataCell>

                  <CTableDataCell class="text-end pe-4">
                    <CButton variant="ghost" color="info" size="sm" @click="editUser(user)" title="Editar">
                      <CIcon icon="cil-settings" />
                    </CButton>
                    <CButton variant="ghost" color="danger" size="sm" @click="deleteUserItem(user.id)" title="Eliminar">
                      <CIcon icon="cil-user-unfollow" />
                    </CButton>
                  </CTableDataCell>
                </CTableRow>
              </CTableBody>
            </CTable>
          </div>
        </CCardBody>
      </CCard>
    </CCol>

    <CModal :visible="showModal" @close="showModal=false" size="lg" backdrop="static" alignment="center">
      <CModalHeader class="border-0 pb-0">
        <CModalTitle class="fw-bold text-primary">
          {{ editing ? 'Configuración de Perfil' : 'Registro de Usuario' }}
        </CModalTitle>
      </CModalHeader>
      <CModalBody class="p-4">
        <CRow class="g-3">
          <CCol md="12">
            <CFormLabel class="fw-bold small text-uppercase">Información Personal</CFormLabel>
            <CFormInput v-model="form.Nombre" placeholder="Nombre completo" class="py-2" />
          </CCol>
          
          <CCol md="6">
            <CFormLabel class="fw-bold small text-uppercase">Nombre de Usuario</CFormLabel>
            <CInputGroup>
              <CInputGroupText>@</CInputGroupText>
              <CFormInput v-model="form.username" placeholder="ej. yvaldez" />
            </CInputGroup>
          </CCol>

          <CCol md="6">
            <CFormLabel class="fw-bold small text-uppercase">Correo Electrónico</CFormLabel>
            <CFormInput v-model="form.Correo" type="email" placeholder="correo@empresa.com" />
          </CCol>

          <CCol md="6">
            <CFormLabel class="fw-bold small text-uppercase">
              {{ editing ? 'Nueva Contraseña (Opcional)' : 'Contraseña' }}
            </CFormLabel>
            <CFormInput v-model="form.password" type="password" placeholder="********" />
          </CCol>

          <CCol md="6">
            <CFormLabel class="fw-bold small text-uppercase">Rol de Acceso</CFormLabel>
            <CFormSelect v-model="form.role">
              <option value="">Seleccionar rol...</option>
              <option value="Admin">Administrador</option>
              <option value="Editor">Editor</option>
              <option value="Vendedor">Vendedor</option>
            </CFormSelect>
          </CCol>
        </CRow>
      </CModalBody>
      <CModalFooter class="border-0">
        <CButton color="light" @click="showModal=false">Cancelar</CButton>
        <CButton color="primary" @click="saveUser" class="px-4 fw-bold shadow">
          {{ editing ? 'Actualizar Usuario' : 'Crear Cuenta' }}
        </CButton>
      </CModalFooter>
    </CModal>
  </CRow>
</template>

<script setup>

import { ref, computed, onMounted } from "vue"
import { getUsers, createUser, updateUser, deleteUser } from "@/services/userService"

const search = ref("")
const showModal = ref(false)
const editing = ref(false)

const users = ref([])

const form = ref({
id: null,
Nombre: "",
Correo: "",
username: "",
role: ""
})

const filteredUsers = computed(() =>
users.value.filter(u =>
u.Nombre?.toLowerCase().includes(search.value.toLowerCase())
)
)

async function loadUsers() {
const res = await getUsers()
users.value = res.data
}
function getRoleColor(role) {
  switch (role?.toLowerCase()) {
    case 'admin': return 'danger'
    case 'editor': return 'info'
    case 'vendedor': return 'success'
    default: return 'secondary'
  }
}

onMounted(loadUsers)

function openModal() {

editing.value = false

form.value = {
id: null,
Nombre: "",
Correo: "",
username: "",
role: ""
}

showModal.value = true
}


function editUser(user) {

editing.value = true

form.value = {
...user,
password: ""
}

showModal.value = true
}

async function saveUser() {

if (editing.value) {

await updateUser(form.value.id, form.value)

} else {

await createUser(form.value)

}

showModal.value = false

await loadUsers()
}

async function deleteUserItem(id) {

if (!confirm("Eliminar usuario?")) return

await deleteUser(id)

await loadUsers()

}

</script>

<style scoped>
.status-active {
  color: #2eb85c;
  background: rgba(46, 184, 92, 0.1);
  padding: 2px 10px;
  border-radius: 20px;
  font-size: 0.85rem;
  font-weight: bold;
  display: inline-block;
}

.status-inactive {
  color: #e55353;
  background: rgba(229, 83, 83, 0.1);
  padding: 2px 10px;
  border-radius: 20px;
  font-size: 0.85rem;
  font-weight: bold;
  display: inline-block;
}

.table thead th {
  font-size: 0.75rem;
  text-transform: uppercase;
  letter-spacing: 1px;
  color: #8a93a2;
}

.shadow-none:focus {
  border-color: #321fdb;
  box-shadow: 0 0 0 0.25rem rgba(50, 31, 219, 0.1) !important;
}

/* Estilo para el Avatar */
.avatar {
  background: linear-gradient(135deg, #3c4b64, #1b222d);
}
</style>