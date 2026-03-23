<template>
  <CRow class="justify-content-center">
    <CCol :xs="12" xl="11">
      <CCard class="shadow-sm border-0 mb-4 bg-white panel-fade-in rounded-4">
        <CCardHeader class="bg-white border-0 py-4 px-4 d-flex justify-content-between align-items-center">
          <div>
            <h4 class="mb-1 fw-bolder text-dark">Proveedores y Suplidores</h4>
            <small class="text-muted">Administra tu base de datos de proveedores logísticos y de inventario.</small>
          </div>
          <CButton color="primary" class="px-4 py-2 shadow-sm rounded-pill fw-bold" @click="openModal()">
            <CIcon icon="cil-plus" class="me-2" />Nuevo Suplidor
          </CButton>
        </CCardHeader>

        <CCardBody class="p-0">
          <div class="px-4 py-3 bg-light border-top border-bottom">
            <CInputGroup style="max-width: 380px;">
              <CInputGroupText class="bg-white border-end-0">
                <CIcon icon="cil-search" size="sm" />
              </CInputGroupText>
              <CFormInput 
                v-model="searchTerm" 
                placeholder="Nombre, RNC o email..." 
                class="border-start-0 shadow-none py-2"
              />
            </CInputGroup>
          </div>

          <CTable align="middle" hover responsive class="mb-0 px-2 rounded-table">
            <CTableHead class="table-light text-uppercase small fw-bold text-muted border-bottom">
              <CTableRow>
                <CTableHeaderCell class="ps-5">Suplidor</CTableHeaderCell>
                <CTableHeaderCell>Contacto</CTableHeaderCell>
                <CTableHeaderCell>Ubicación</CTableHeaderCell>
                <CTableHeaderCell class="text-end pe-5">Acciones</CTableHeaderCell>
              </CTableRow>
            </CTableHead>

            <CTableBody>
              <CTableRow v-for="supplier in filteredSuppliers" :key="supplier.id" class="supplier-row align-items-center">
                <CTableDataCell class="ps-5">
                  <div class="fw-bold text-dark h6 mb-0">{{ supplier.name }}</div>
                  <small class="text-muted extra-small">#ID{{ supplier.id }}</small>
                </CTableDataCell>

                <CTableDataCell>
                  <div class="d-flex flex-column gap-1">
                    <span class="small d-flex align-items-center text-secondary">
                      <CIcon icon="cil-phone" size="sm" class="me-2" />
                      {{ supplier.phone || 'N/A' }}
                    </span>
                    <span class="small d-flex align-items-center text-primary fw-semibold">
                      <CIcon icon="cil-envelope-closed" size="sm" class="me-2 text-muted" />
                      {{ supplier.email || 'N/A' }}
                    </span>
                  </div>
                </CTableDataCell>

                <CTableDataCell>
                  <span class="small text-muted d-flex align-items-center">
                    <CIcon icon="cil-location-pin" size="sm" class="me-2 text-primary" />
                    {{ supplier.address || 'Sin especificar' }}
                  </span>
                </CTableDataCell>

                <CTableDataCell class="text-end pe-5">
                  <CButtonGroup class="action-buttons-group">
                    <CButton 
                      size="sm" 
                      color="warning" 
                      variant="ghost" 
                      title="Editar"
                      class="rounded-circle ms-1 p-2"
                      @click="openModal(supplier)"
                    >
                      <CIcon icon="cil-pencil" />
                    </CButton>
                    <CButton 
                      size="sm" 
                      color="danger" 
                      variant="ghost" 
                      title="Eliminar"
                      class="rounded-circle ms-1 p-2"
                      @click="confirmDelete(supplier)"
                    >
                      <CIcon icon="cil-trash" />
                    </CButton>
                  </CButtonGroup>
                </CTableDataCell>
              </CTableRow>

              <CTableRow v-if="filteredSuppliers.length === 0">
                <CTableDataCell colspan="4" class="text-center py-5 text-muted small bg-light">
                  <CIcon icon="cil-find-in-page" size="2xl" class="mb-3 d-block mx-auto opacity-25" />
                  No hay proveedores registrados que coincidan con "{{ searchTerm }}"
                </CTableDataCell>
              </CTableRow>
            </CTableBody>
          </CTable>
        </CCardBody>
      </CCard>
    </CCol>

    <CModal :visible="modalVisible" @close="closeModal" backdrop="static" size="lg" alignment="center">
      <CModalHeader class="border-bottom-0 bg-white py-4 px-4">
        <CModalTitle class="fw-bold h5 text-dark">
          {{ editingSupplier ? 'Actualizar Información' : 'Registrar Nuevo Suplidor' }}
        </CModalTitle>
      </CModalHeader>
      
      <CModalBody class="p-4 pt-0">
        <CForm @submit.prevent="handleSave" id="supplierForm">
          <CRow class="g-3">
            <CCol md="12">
              <CFormLabel class="small fw-bold text-muted text-uppercase">Nombre / Razón Social</CFormLabel>
              <CFormInput v-model="form.name" required placeholder="Ej: Inversiones Globales Valdez" class="shadow-none" />
            </CCol>
            
            <CCol md="6">
              <CFormLabel class="small fw-bold text-muted text-uppercase">Teléfono (WhatsApp)</CFormLabel>
              <CFormInput v-model="form.phone" placeholder="809-XXX-XXXX" class="shadow-none" />
            </CCol>
            
            <CCol md="6">
              <CFormLabel class="small fw-bold text-muted text-uppercase">Correo Electrónico</CFormLabel>
              <CFormInput type="email" v-model="form.email" placeholder="contacto@empresa.com" class="shadow-none" />
            </CCol>
            
            <CCol md="12">
              <CFormLabel class="small fw-bold text-muted text-uppercase">Dirección Física</CFormLabel>
              <CFormTextarea v-model="form.address" rows="3" placeholder="Calle, Edificio, Ciudad..." class="shadow-none"></CFormTextarea>
            </CCol>
          </CRow>
        </CForm>
      </CModalBody>

      <CModalFooter class="border-top-0 bg-light p-3">
        <CButton color="light" variant="ghost" @click="closeModal" class="px-4 fw-semibold text-muted">Cancelar</CButton>
        <CButton color="primary" type="submit" form="supplierForm" class="px-5 shadow-sm fw-bold rounded-pill">
          {{ editingSupplier ? 'Actualizar' : 'Registrar' }}
        </CButton>
      </CModalFooter>
    </CModal>

    <CModal :visible="deleteModalVisible" @close="deleteModalVisible = false" size="sm" alignment="center">
      <CModalBody class="p-5 text-center modal-delete-content rounded-4 bg-white">
        <div class="mb-4">
          <CIcon icon="cil-warning" size="4xl" class="text-danger opacity-75 d-block mx-auto mb-2" />
          <h5 class="fw-bolder text-dark h4 mt-3">¿Estás seguro?</h5>
        </div>
        
        <p class="text-secondary small mb-4 px-2">
          El suplidor <b class="text-dark">{{ supplierToDelete?.name }}</b> será eliminado permanentemente. No podrás recuperar esta información.
        </p>
        
        <div class="d-grid gap-2 mt-2">
          <CButton color="danger" class="text-white fw-bold shadow-sm rounded-pill py-2" @click="executeDelete">
            Sí, eliminar permanentemente
          </CButton>
          <CButton color="secondary" variant="ghost" @click="deleteModalVisible = false" class="py-2 text-muted fw-semibold">
            Cancelar, mantener registro
          </CButton>
        </div>
      </CModalBody>
    </CModal>
  </CRow>
</template>

<script setup>
import { ref, computed, onMounted } from "vue"
import { toast } from 'vue-sonner' // Notificaciones premium
import { CIcon } from '@coreui/icons-vue' // Asegúrate de tener instalado @coreui/icons-vue
import { cilSearch, cilPlus, cilTruck, cilPhone, cilEnvelopeClosed, cilLocationPin, cilPencil, cilTrash, cilWarning, cilFindInPage } from '@coreui/icons' // Importar los iconos necesarios



// --- Servicios Simulados (Asegúrate de conectarlos a tus servicios reales) ---
// const api = {
//   getSuppliers: () => { return { data: [ {id:5, name: 'asda', phone:'sda', email:'sda@asd.com', address:'sd'}]}},
//   createSupplier: (data) => Promise.resolve(data),
//   updateSupplier: (id, data) => Promise.resolve(data),
//   deleteSupplier: (id) => Promise.resolve(id)
// }

// Si no tienes los servicios conectados, descomenta la simulación de arriba y comenta las importaciones reales.
import { getSuppliers, createSupplier, updateSupplier, deleteSupplier as apiDeleteSupplier } from "@/services/supplierService"

// --- ESTADOS ---
const suppliers = ref([])
const searchTerm = ref("")
const modalVisible = ref(false)
const deleteModalVisible = ref(false)
const editingSupplier = ref(null)
const supplierToDelete = ref(null)

const form = ref({
  id: null,
  name: "",
  phone: "",
  email: "",
  address: ""
})

// --- BÚSQUEDA ---
const filteredSuppliers = computed(() => {
  const term = searchTerm.value.toLowerCase()
  return suppliers.value.filter(s => 
    s.name.toLowerCase().includes(term) || 
    (s.email && s.email.toLowerCase().includes(term))
  )
})

// --- CARGA ---
const loadSuppliers = async () => {
  try {
    const res = await getSuppliers()
    // Si res no es nulo, setea la data. 
    suppliers.value = res?.data || [] 
  } catch (e) {
    toast.error("Error al conectar con el servidor de base de datos.")
  }
}

// --- ACCIONES FORMULARIO ---
const openModal = (supplier = null) => {
  if (supplier) {
    editingSupplier.value = supplier
    form.value = { ...supplier }
  } else {
    editingSupplier.value = null
    form.value = { id: null, name: "", phone: "", email: "", address: "" }
  }
  modalVisible.value = true
}

const closeModal = () => { modalVisible.value = false }

const handleSave = async () => {
  // Validación básica
  if (!form.value.name) return;

  const promise = editingSupplier.value 
    ? updateSupplier(form.value.id, form.value)
    : createSupplier(form.value)

  // Feedback premium con Sonner
  toast.promise(promise, {
    loading: editingSupplier.value ? 'Actualizando datos...' : 'Registrando suplidor...',
    success: () => {
      modalVisible.value = false
      loadSuppliers()
      return editingSupplier.value ? 'Suplidor actualizado con éxito' : 'Suplidor registrado con éxito'
    },
    error: 'Hubo un error al intentar guardar la información.'
  })
}

// --- ACCIONES ELIMINACIÓN ---
const confirmDelete = (supplier) => {
  supplierToDelete.value = supplier
  deleteModalVisible.value = true
}

const executeDelete = async () => {
  const id = supplierToDelete.value.id
  deleteModalVisible.value = false
  
  const promise = apiDeleteSupplier(id)

  toast.promise(promise, {
    loading: 'Eliminando registro permanentemente...',
    success: () => {
      loadSuppliers()
      return 'El suplidor ha sido eliminado de la base de datos.'
    },
    error: 'Error de servidor. No se pudo completar la eliminación.'
  })
}

onMounted(loadSuppliers)
</script>

<style scoped>
/* Transición de carga inicial */
.panel-fade-in {
  animation: fadeIn 0.4s ease-out;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}

/* Fachada de la Tabla Principal */
.rounded-table {
  border-collapse: separate;
  border-spacing: 0;
}

.table-light th {
  font-size: 0.7rem !important;
  text-transform: uppercase;
  letter-spacing: 1.2px;
  color: #a0aec0;
  padding: 1rem 0.75rem;
}

.supplier-row {
  transition: all 0.2s ease-in-out;
}

.supplier-row:hover {
  background-color: #fcfcfc !important;
  box-shadow: 0 4px 12px rgba(0,0,0,0.03);
  z-index: 1;
  position: relative;
}

/* Ocultar botones de acción y mostrarlos en Hover */
.action-buttons-group {
  opacity: 0;
  transform: translateX(5px);
  transition: all 0.2s ease-in-out;
}

.supplier-row:hover .action-buttons-group {
  opacity: 1;
  transform: translateX(0);
}

/* Ajustes de tipografía */
.h6 {
  font-size: 0.9rem;
}

.extra-small {
  font-size: 0.65rem;
  color: #cbd5e0;
}

/* Estilos de Modales */
:deep(.modal-content) {
  border: none;
  border-radius: 12px;
  box-shadow: 0 25px 50px -12px rgba(0,0,0,0.15);
}

:deep(.modal-backdrop) {
  background-color: rgba(30, 40, 50, 0.4);
}

/* Fix para inputs sin sombra */
:deep(.form-control:focus) {
  box-shadow: 0 0 0 2px rgba(50, 150, 250, 0.2) !important;
  border-color: #3182ce !important;
}

/* Fix para botón Cancelar invisible en Modal de Borrado */
.modal-delete-content {
  background-image: linear-gradient(to bottom, #fff, #f9fafb);
}

.btn-ghost-secondary.text-muted:hover {
  background-color: #f1f5f9;
  color: #4a5568 !important;
}
</style>