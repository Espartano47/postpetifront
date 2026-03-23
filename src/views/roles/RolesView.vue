<template>
  <CRow>
    <CCol>
      <CCard class="shadow-sm border-0">
        <CCardHeader class="d-flex justify-content-between align-items-center bg-white py-3">
          <h5 class="mb-0 fw-bold text-dark">Roles y Permisos</h5>
          <CButton color="primary" size="sm" @click="openModal">
            <CIcon icon="cil-plus" class="me-2" />Nuevo Rol
          </CButton>
        </CCardHeader>

        <CCardBody>
          <CTable align="middle" hover responsive class="mb-0">
            <CTableHead class="table-light">
              <CTableRow>
                <CTableHeaderCell>Rol</CTableHeaderCell>
                <CTableHeaderCell style="width: 60%;">Permisos Asignados</CTableHeaderCell>
                <CTableHeaderCell class="text-end pe-4">Acciones</CTableHeaderCell>
              </CTableRow>
            </CTableHead>

            <CTableBody>
              <CTableRow v-for="role in roles" :key="role.id">
                <CTableDataCell>
                  <div class="fw-bold text-dark">{{ role.name }}</div>
                  <small class="text-muted">ID: {{ role.id }}</small>
                </CTableDataCell>
                <CTableDataCell>
                  <CBadge 
                    v-for="perm in role.permisos.slice(0, 5)" 
                    :key="perm"
                    color="info" 
                    class="me-1 fw-normal px-2 py-1"
                  >
                    {{ perm }}
                  </CBadge>
                  <CBadge v-if="role.permisos.length > 5" color="secondary" variant="outline">
                    +{{ role.permisos.length - 5 }} más
                  </CBadge>
                  <span v-if="role.permisos.length === 0" class="text-muted small">Sin permisos asignados</span>
                </CTableDataCell>
                <CTableDataCell class="text-end pe-4">
                  <CButton size="sm" color="warning" variant="ghost" class="me-1" @click="editRole(role)">
                    <CIcon icon="cil-pencil" />
                  </CButton>
                  <CButton size="sm" color="danger" variant="ghost" @click="deleteRoleItem(role.id)">
                    <CIcon icon="cil-trash" />
                  </CButton>
                </CTableDataCell>
              </CTableRow>
            </CTableBody>
          </CTable>
        </CCardBody>
      </CCard>
    </CCol>

    <CModal size="lg" :visible="showModal" @close="showModal = false" backdrop="static">
      <CModalHeader class="bg-light">
        <CModalTitle class="fw-bold">{{ editing ? "Editar Rol" : "Nuevo Rol" }}</CModalTitle>
      </CModalHeader>

      <CModalBody class="p-4">
        <div class="mb-4">
          <CFormLabel class="fw-bold text-uppercase small text-muted">Nombre del Rol</CFormLabel>
          <CFormInput v-model="form.name" placeholder="Ej: Administrador" class="py-2 shadow-sm" />
        </div>

        <div class="d-flex justify-content-between align-items-center mb-3 border-bottom pb-2">
          <h6 class="mb-0 fw-bold text-primary">Matriz de Permisos</h6>
          <CButton color="link" size="sm" class="text-decoration-none p-0" @click="toggleAllPermissions">
            {{ allSelected ? 'Deseleccionar todos' : 'Seleccionar todos' }}
          </CButton>
        </div>

        <div class="permissions-matrix rounded border overflow-hidden">
          <div v-for="(perms, module) in groupedPermissions" :key="module" class="permission-row d-flex align-items-center border-bottom bg-white">
            
            <div class="module-column bg-light border-end p-3 fw-bold text-capitalize">
              {{ module }}
            </div>
            
            <div class="actions-column p-3 d-flex flex-wrap gap-4">
              <div v-for="p in perms" :key="p.name">
                <CFormCheck
                  :id="p.name"
                  :label="formatActionLabel(p.name)"
                  :value="p.name"
                  v-model="form.permisos"
                  class="cursor-pointer action-check"
                />
              </div>
            </div>
          </div>
        </div>
      </CModalBody>

      <CModalFooter class="border-top-0">
        <CButton color="secondary" variant="ghost" @click="showModal = false">Cancelar</CButton>
        <CButton color="primary" class="px-5 shadow-sm" @click="saveRole">
          {{ editing ? 'Actualizar Rol' : 'Guardar Rol' }}
        </CButton>
      </CModalFooter>
    </CModal>
  </CRow>
</template>

<script setup>
import { ref, computed, onMounted } from "vue"
import { getRoles, createRole, updateRole, deleteRole, getPermissions } from "@/services/roleService"

// --- ESTADOS ---
const roles = ref([])
const permissions = ref([]) 
const showModal = ref(false)
const editing = ref(false)

const form = ref({
  id: null,
  name: "",
  permisos: []
})

// --- LÓGICA DE AGRUPACIÓN (MODAL) ---
const groupedPermissions = computed(() => {
  const groups = {}
  
  permissions.value.forEach(permName => {
    // Dividimos por ":" (ej: "productos:read")
    const [module, action] = permName.includes(':') 
      ? permName.split(':') 
      : ['General', permName]
    
    if (!groups[module]) groups[module] = []
    
    groups[module].push({
      name: permName,
      action: action
    })
  })
  return groups
})

// Traduce la acción técnica (read/create) a algo legible
function formatActionLabel(permName) {
  if (!permName.includes(':')) return permName
  const action = permName.split(':')[1]
  
  const dictionary = {
    'read': 'Leer',
    'create': 'Crear',
    'update': 'Editar',
    'delete': 'Eliminar'
  }
  return dictionary[action] || action
}

const allSelected = computed(() => {
  return permissions.value.length > 0 && form.value.permisos.length === permissions.value.length
})

function toggleAllPermissions() {
  form.value.permisos = allSelected.value ? [] : [...permissions.value]
}

// --- ACCIONES API ---
async function loadRoles() {
  try {
    const res = await getRoles()
    roles.value = res.data.data.map(r => ({ ...r, permisos: r.permisos || [] }))
  } catch (e) { console.error("Error roles:", e) }
}

async function loadPermissions() {
  try {
    const res = await getPermissions()
    permissions.value = res.data.data.map(p => p.name)
  } catch (e) { console.error("Error permisos:", e) }
}

onMounted(() => {
  loadRoles()
  loadPermissions()
})

// --- GESTIÓN DE MODAL ---
function openModal() {
  editing.value = false
  form.value = { id: null, name: "", permisos: [] }
  showModal.value = true
}

function editRole(role) {
  editing.value = true
  form.value = { 
    id: role.id, 
    name: role.name, 
    permisos: [...role.permisos] 
  }
  showModal.value = true
}

async function saveRole() {
  if (!form.value.name) return alert("El nombre es requerido")
  try {
    if (editing.value) {
      await updateRole(form.value.id, form.value)
    } else {
      await createRole(form.value)
    }
    showModal.value = false
    loadRoles()
  } catch (e) { alert("Error al procesar la solicitud") }
}

async function deleteRoleItem(id) {
  if (confirm("¿Estás seguro de eliminar este rol?")) {
    await deleteRole(id)
    loadRoles()
  }
}
</script>

<style scoped>
/* Tabla Principal */
.table-light th {
  font-size: 0.75rem;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  color: #6c757d;
}

/* Matriz de Permisos en el Modal */
.permissions-matrix {
  border: 1px solid #e9ecef;
}

.permission-row:last-child {
  border-bottom: none;
}

.module-column {
  width: 160px;
  min-width: 160px;
  font-size: 0.85rem;
  color: #3c4b64;
}

.actions-column {
  flex-grow: 1;
}

/* Estilo de los Checks */
.action-check :deep(.form-check-label) {
  font-size: 0.85rem;
  cursor: pointer;
  color: #6c757d;
  transition: 0.2s;
}

.action-check :deep(.form-check-input:checked ~ .form-check-label) {
  color: var(--cui-primary);
  font-weight: 600;
}

.permission-row:hover {
  background-color: #f8f9fa !important;
}

.cursor-pointer {
  cursor: pointer;
}
</style>