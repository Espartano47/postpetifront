<template>
  <CRow class="justify-content-center">
    <CCol lg="11" xl="10">
      <CCard class="shadow-sm border-0 mb-4 bg-white rounded-4 panel-fade-in">
        <CCardHeader class="bg-white border-0 py-4 px-4 d-flex justify-content-between align-items-center">
          <div>
            <h4 class="mb-1 fw-bolder text-dark">Gestión de Categorías</h4>
            <small class="text-muted">Organiza tus productos por grupos, tipos o familias.</small>
          </div>
          <CButton color="primary" class="px-4 py-2 shadow-sm rounded-pill fw-bold" @click="openModal()">
            <CIcon icon="cil-plus" class="me-2" />Nueva Categoría
          </CButton>
        </CCardHeader>

        <CCardBody class="p-0">
          <div class="px-4 py-3 bg-light border-top border-bottom d-flex justify-content-between align-items-center">
            <CInputGroup style="max-width: 400px;">
              <CInputGroupText class="bg-white border-end-0">
                <CIcon icon="cil-search" size="sm" />
              </CInputGroupText>
              <CFormInput 
                v-model="searchQuery" 
                placeholder="Buscar por nombre..." 
                class="border-start-0 shadow-none py-2"
              />
            </CInputGroup>
            
            <div class="small text-muted fw-semibold text-uppercase">
              Mostrando {{ paginatedCategories.length }} de {{ filteredCategories.length }} registros
            </div>
          </div>

          <CTable align="middle" hover responsive class="mb-0">
            <CTableHead class="table-light text-uppercase small fw-bold text-muted border-bottom">
              <CTableRow>
                <CTableHeaderCell @click="sortBy('id')" class="ps-5 cursor-pointer">
                  ID <CIcon v-if="sortKey==='id'" :icon="sortOrder==='asc' ? 'cil-arrow-top' : 'cil-arrow-bottom'" size="sm"/>
                </CTableHeaderCell>
                <CTableHeaderCell @click="sortBy('name')" class="cursor-pointer">
                  Nombre <CIcon v-if="sortKey==='name'" :icon="sortOrder==='asc' ? 'cil-arrow-top' : 'cil-arrow-bottom'" size="sm"/>
                </CTableHeaderCell>
                <CTableHeaderCell>Descripción</CTableHeaderCell>
                <CTableHeaderCell class="text-end pe-5">Acciones</CTableHeaderCell>
              </CTableRow>
            </CTableHead>

            <CTableBody>
              <CTableRow v-for="category in paginatedCategories" :key="category.id" class="category-row">
                <CTableDataCell class="ps-5 fw-bold text-primary">#{{ category.id }}</CTableDataCell>
                <CTableDataCell class="fw-bold text-dark">{{ category.name }}</CTableDataCell>
                <CTableDataCell class="text-muted small w-50">
                  {{ category.description || 'Sin descripción adicional' }}
                </CTableDataCell>
                <CTableDataCell class="text-end pe-5">
                  <CButtonGroup class="action-buttons">
                    <CButton size="sm" color="warning" variant="ghost" class="rounded-circle mx-1" @click="openModal(category)">
                      <CIcon icon="cil-pencil" />
                    </CButton>
                    <CButton size="sm" color="danger" variant="ghost" class="rounded-circle mx-1" @click="askDeleteConfirmation(category)">
                      <CIcon icon="cil-trash" />
                    </CButton>
                  </CButtonGroup>
                </CTableDataCell>
              </CTableRow>

              <CTableRow v-if="paginatedCategories.length === 0">
                <CTableDataCell colspan="4" class="text-center py-5 text-muted small bg-light">
                  No se encontraron categorías.
                </CTableDataCell>
              </CTableRow>
            </CTableBody>
          </CTable>

          <div class="px-4 py-3 bg-white border-top d-flex justify-content-center">
            <CPagination aria-label="Navegación de categorías">
              <CPaginationItem 
                aria-label="Anterior" 
                :disabled="currentPage === 1" 
                @click="currentPage--" 
                class="cursor-pointer"
              >
                <span aria-hidden="true">&laquo;</span>
              </CPaginationItem>
              <CPaginationItem active>{{ currentPage }} de {{ totalPages || 1 }}</CPaginationItem>
              <CPaginationItem 
                aria-label="Siguiente" 
                :disabled="currentPage >= totalPages" 
                @click="currentPage++" 
                class="cursor-pointer"
              >
                <span aria-hidden="true">&raquo;</span>
              </CPaginationItem>
            </CPagination>
          </div>
        </CCardBody>
      </CCard>
    </CCol>

    <CModal :visible="modalVisible" @close="closeModal" backdrop="static" size="lg" alignment="center">
      <CModalHeader class="border-0 bg-light py-3">
        <CModalTitle class="fw-bold text-dark">
          {{ editingCategory ? 'Actualizar Categoría' : 'Nueva Categoría de Producto' }}
        </CModalTitle>
      </CModalHeader>
      <CModalBody class="p-4">
        <CForm @submit.prevent="saveCategory" id="categoryForm">
          <CRow class="g-3">
            <CCol md="12">
              <CFormLabel class="small fw-bold text-muted text-uppercase">Nombre de la Categoría</CFormLabel>
              <CFormInput v-model="form.name" required placeholder="Ej: Bebidas, Electrónicos, Repuestos..." />
            </CCol>
            <CCol md="12">
              <CFormLabel class="small fw-bold text-muted text-uppercase">Descripción (Opcional)</CFormLabel>
              <CFormTextarea v-model="form.description" rows="3" placeholder="Breve descripción del grupo de productos..." />
            </CCol>
          </CRow>
        </CForm>
      </CModalBody>
      <CModalFooter class="border-0 bg-light">
        <CButton color="secondary" variant="ghost" @click="closeModal" class="fw-semibold text-muted">Cancelar</CButton>
        <CButton color="primary" type="submit" form="categoryForm" class="px-4 shadow-sm fw-bold rounded-pill">
          {{ editingCategory ? 'Guardar Cambios' : 'Crear Categoría' }}
        </CButton>
      </CModalFooter>
    </CModal>

    <CModal :visible="confirmVisible" @close="confirmVisible = false" size="sm" alignment="center">
      <CModalBody class="p-4 text-center">
        <div class="icon-warning-container mb-3 mx-auto">
          <CIcon icon="cil-warning" size="3xl" class="text-danger" />
        </div>
        <h5 class="fw-bolder text-dark mb-2">¿Eliminar categoría?</h5>
        <p class="text-muted small">
          Estás intentando eliminar <span class="text-dark fw-bold">{{ categoryToDelete?.name }}</span>.
          Los productos asociados podrían quedar sin categoría.
        </p>
        
        <div class="d-grid gap-2 mt-4">
          <CButton color="danger" class="text-white fw-bold py-2 shadow-sm rounded-pill" @click="executeDelete">
            Sí, eliminar ahora
          </CButton>
          <CButton color="secondary" variant="ghost" @click="confirmVisible = false" class="py-2 text-muted fw-semibold">
            Cancelar, mantener
          </CButton>
        </div>
      </CModalBody>
    </CModal>
  </CRow>
</template>

<script setup>
import { ref, computed, onMounted, watch } from "vue"
import { toast } from 'vue-sonner'
import { 
  getCategories, createCategory, updateCategory, deleteCategory as apiDeleteCategory 
} from "@/services/categoryService"

// --- ESTADOS ---
const categories = ref([])
const modalVisible = ref(false)
const confirmVisible = ref(false)
const editingCategory = ref(null)
const categoryToDelete = ref(null)
const form = ref({ id: null, name: "", description: "" })

const searchQuery = ref("")
const sortKey = ref("id")
const sortOrder = ref("asc")
const currentPage = ref(1)
const pageSize = 5

// --- LÓGICA DE CARGA ---
const loadCategories = async () => {
  try {
    const res = await getCategories()
    categories.value = res.data || []
  } catch (error) {
    toast.error("Error al cargar categorías")
  }
}

// --- FILTRADO Y ORDEN ---
const filteredCategories = computed(() => {
  let result = [...categories.value]
  if (searchQuery.value) {
    const q = searchQuery.value.toLowerCase()
    result = result.filter(c => c.name.toLowerCase().includes(q))
  }
  return result.sort((a,b) => {
    const modifier = sortOrder.value === 'asc' ? 1 : -1
    if (a[sortKey.value] < b[sortKey.value]) return -1 * modifier
    if (a[sortKey.value] > b[sortKey.value]) return 1 * modifier
    return 0
  })
})

const totalPages = computed(() => Math.ceil(filteredCategories.value.length / pageSize))
const paginatedCategories = computed(() => {
  const start = (currentPage.value - 1) * pageSize
  return filteredCategories.value.slice(start, start + pageSize)
})

const sortBy = (key) => {
  if (sortKey.value === key) {
    sortOrder.value = sortOrder.value === 'asc' ? 'desc' : 'asc'
  } else {
    sortKey.value = key
    sortOrder.value = 'asc'
  }
}

// --- ACCIONES ---
const openModal = (category = null) => {
  if (category) {
    editingCategory.value = category
    form.value = { ...category }
  } else {
    editingCategory.value = null
    form.value = { id: null, name: "", description: "" }
  }
  modalVisible.value = true
}

const closeModal = () => modalVisible.value = false

const saveCategory = async () => {
  const promise = editingCategory.value 
    ? updateCategory(form.value.id, form.value)
    : createCategory(form.value)

  toast.promise(promise, {
    loading: 'Procesando categoría...',
    success: () => {
      modalVisible.value = false
      loadCategories()
      return editingCategory.value ? 'Categoría actualizada' : 'Categoría creada'
    },
    error: 'Error al procesar la solicitud'
  })
}

const askDeleteConfirmation = (category) => {
  categoryToDelete.value = category
  confirmVisible.value = true
}

const executeDelete = async () => {
  const id = categoryToDelete.value.id
  confirmVisible.value = false
  
  const promise = apiDeleteCategory(id)
  toast.promise(promise, {
    loading: 'Eliminando...',
    success: () => {
      loadCategories()
      return 'Categoría eliminada'
    },
    error: 'No se pudo eliminar'
  })
}

onMounted(loadCategories)
watch(searchQuery, () => currentPage.value = 1)
</script>

<style scoped>
.panel-fade-in { animation: fadeIn 0.4s ease-out; }
@keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }

.cursor-pointer { cursor: pointer; }
.category-row { transition: all 0.2s; }
.category-row:hover { background-color: #f8fafc !important; }

.action-buttons { opacity: 0.2; transition: 0.3s; }
.category-row:hover .action-buttons { opacity: 1; }

.icon-warning-container {
  width: 60px; height: 60px;
  background: #fff5f5;
  border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
}

:deep(.modal-content) { border-radius: 16px; border: none; }
</style>