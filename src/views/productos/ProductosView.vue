<template>
  <CRow>
    <CCol :xs="12">
      <CCard class="mb-4 border-0 shadow-sm">
        <CCardHeader class="bg-white border-0 py-3">
          <div class="d-flex justify-content-between align-items-center">
            <div>
              <h5 class="mb-0 fw-bold">Catálogo de Inventario</h5>
              <p class="text-muted small mb-0">Control de existencias y precios unitarios</p>
            </div>
            <CButton color="primary" class="shadow-sm d-flex align-items-center" @click="openModal">
              <CIcon icon="cil-plus" class="me-2" />
              Nuevo Producto
            </CButton>
          </div>
        </CCardHeader>

        <CCardBody>
          <CRow class="mb-4 g-3">
            <CCol md="4">
              <CInputGroup class="shadow-sm">
                <CInputGroupText class="bg-white border-end-0">
                  <CIcon icon="cilMagnifyingGlass" />
                </CInputGroupText>
                <CFormInput 
                  v-model="search" 
                  placeholder="Buscar producto..." 
                  class="border-start-0 shadow-none py-2"
                />
              </CInputGroup>
            </CCol>
          </CRow>

          <div class="table-responsive rounded-3 border">
            <CTable align="middle" class="mb-0" hover>
              <CTableHead color="light">
                <CTableRow>
                  <CTableHeaderCell class="ps-4">Detalle del Producto</CTableHeaderCell>
                  <CTableHeaderCell>Precio Unitario</CTableHeaderCell>
                  <CTableHeaderCell>Disponibilidad</CTableHeaderCell>
                  <CTableHeaderCell class="text-end pe-4">Gestión</CTableHeaderCell>
                </CTableRow>
              </CTableHead>
              <CTableBody>
                <CTableRow v-for="product in filteredProducts" :key="product.id">
                  <CTableDataCell class="ps-4">
                    <div class="d-flex align-items-center">
                      
                      <div class="product-icon me-3">
                        <img
                          :src="product.image ? api.defaults.baseURL + product.image : defaultImage"
                          @error="onImageError"
                          class="product-img"
                        />
                      </div>

                      <span class="fw-bold text-dark">
                        {{ product.name }}
                      </span>

                    </div>
                  </CTableDataCell>

                  <CTableDataCell>
                    <span class="badge bg-light text-dark border fw-bold px-3">
                      $ {{ Number(product.price).toFixed(2) }}
                    </span>
                  </CTableDataCell>

                  <CTableDataCell>
                    <div class="d-flex flex-column" style="max-width: 150px;">
                      <div class="d-flex justify-content-between mb-1">
                        <small :class="getStockColor(product.stock)">
                          {{ product.stock <= 5 ? '¡Stock Bajo!' : 'En Stock' }}
                        </small>
                        <small class="fw-bold">{{ product.stock }} u.</small>
                      </div>
                      <CProgress :height="6">
                        <CProgressBar 
                          :value="product.stock" 
                          :color="getStockColorClass(product.stock)" 
                          :max="100" 
                        />
                      </CProgress>
                    </div>
                  </CTableDataCell>

                  <CTableDataCell class="text-end pe-4">
                    <CButton 
                      variant="ghost" 
                      color="warning" 
                      size="sm" 
                      class="me-1 rounded-circle" 
                      @click="editProduct(product)"
                    >
                      <CIcon icon="cil-pencil" />
                    </CButton>
                    <CButton 
                      variant="ghost" 
                      color="danger" 
                      size="sm" 
                      class="rounded-circle" 
                      @click="deleteProductItem(product.id)"
                    >
                      <CIcon icon="cil-trash" />
                    </CButton>
                  </CTableDataCell>
                </CTableRow>
              </CTableBody>
            </CTable>
          </div>
        </CCardBody>
      </CCard>
    </CCol>

<CModal :visible="showModal" @close="showModal=false" alignment="center" backdrop="static">
  <CModalHeader class="border-0">
    <CModalTitle class="fw-bold">
      {{ editing ? 'Modificar Producto' : 'Añadir al Inventario' }}
    </CModalTitle>
  </CModalHeader>

  <CModalBody class="px-4 pb-4">
    <CRow class="g-3">

      <!-- Nombre -->
      <CCol :xs="12">
        <CFormLabel>Nombre del Producto</CFormLabel>
        <CFormInput 
          v-model="form.name"
          placeholder="Ej: Coca Cola 2L"
          class="py-2 shadow-none"
        />
      </CCol>

      <!-- Descripción -->
      <CCol :xs="12">
        <CFormLabel>Descripción</CFormLabel>
        <CFormTextarea
          v-model="form.description"
          rows="2"
          placeholder="Descripción opcional del producto"
          class="shadow-none"
        />
      </CCol>

      <!-- Precio venta -->
      <CCol :md="6">
        <CFormLabel>Precio de Venta</CFormLabel>
        <CInputGroup>
          <CInputGroupText>$</CInputGroupText>
          <CFormInput
            v-model="form.price"
            type="number"
            step="0.01"
            class="shadow-none"
          />
        </CInputGroup>
      </CCol>

      <!-- Costo -->
      <CCol :md="6">
        <CFormLabel>Costo</CFormLabel>
        <CInputGroup>
          <CInputGroupText>$</CInputGroupText>
          <CFormInput
            v-model="form.cost"
            type="number"
            step="0.01"
            class="shadow-none"
          />
        </CInputGroup>
      </CCol>

      <!-- Stock -->
      <CCol :md="6">
        <CFormLabel>Stock Inicial</CFormLabel>
        <CFormInput
          v-model="form.stock"
          type="number"
          class="shadow-none"
        />
      </CCol>

      <!-- Stock mínimo -->
      <CCol :md="6">
        <CFormLabel>Stock Mínimo</CFormLabel>
        <CFormInput
          v-model="form.min_stock"
          type="number"
          class="shadow-none"
        />
      </CCol>

      <!-- Código de barras -->
      <CCol :md="6">
        <CFormLabel>Código de Barras</CFormLabel>
        <CFormInput
          v-model="form.barcode"
          placeholder="Escanear o escribir código"
          class="shadow-none"
        />
      </CCol>

      <!-- Estado -->
      <CCol :md="6">
        <CFormLabel>Estado</CFormLabel>
        <CFormSelect v-model="form.status">
          <option :value="1">Activo</option>
          <option :value="0">Inactivo</option>
        </CFormSelect>
      </CCol>

      <!-- Foto -->
      <CCol :xs="12">
        <CFormLabel>Foto del Producto</CFormLabel>
        <CFormInput
          type="file"
          @change="handlePhoto"
        />
      </CCol>

    </CRow>
  </CModalBody>

  <CModalFooter class="border-0">
    <CButton color="light" @click="showModal=false">
      Cancelar
    </CButton>

    <CButton 
      color="primary" 
      @click="saveProduct"
      class="px-4 fw-bold shadow-sm"
    >
      {{ editing ? 'Actualizar' : 'Guardar Producto' }}
    </CButton>
  </CModalFooter>
</CModal>
  </CRow>
</template>

<script setup>

import { ref, computed, onMounted } from "vue"
import { getProducts, createProduct, updateProduct, deleteProduct } from "@/services/productService"
import api from "@/services/api"

console.log("API URL:", api.defaults.baseURL)

const defaultImage = "https://tse3.mm.bing.net/th/id/OIP.uUMd1eqBlorYKL8eUAYSEAAAAA?rs=1&pid=ImgDetMain&o=7&rm=3"

const search = ref("")
const showModal = ref(false)
const editing = ref(false)

const products = ref([])

const form = ref({
id: null,
name: "",
price: "",
stock: ""
})

const filteredProducts = computed(() =>
products.value.filter(p =>
p.name?.toLowerCase().includes(search.value.toLowerCase())
)
)

async function loadProducts() {
  const res = await getProducts()
  products.value = res.data
}

onMounted(loadProducts)

function openModal() {
  editing.value = false
  form.value = {
    id: null,
    name: "",
    description: "", // Agregado
    price: "",
    cost: "",        // Agregado
    stock: "",
    image: null      // Inicializamos como null
  }
  showModal.value = true
}

// En editProduct
function editProduct(product) {
  editing.value = true
  form.value = { ...product, image: null } // Cargamos los datos, pero reseteamos el input de imagen
  showModal.value = true
}

async function saveProduct() {
  const formData = new FormData()
  formData.append("name", form.value.name)
  formData.append("description", form.value.description)
  formData.append("price", form.value.price)
  formData.append("cost", form.value.cost)
  formData.append("stock", form.value.stock)

  // Solo agregar imagen si hay archivo
  if (form.value.image instanceof File) {
    formData.append("image", form.value.image)
  }

if (editing.value) {
  // Pasamos 'true' como tercer argumento
  await updateProduct(form.value.id, formData, true) 
} else {
  // Pasamos 'true' como segundo argumento
  await createProduct(formData, true)
}

  showModal.value = false
  await loadProducts()
}


async function deleteProductItem(id) {

  if (!confirm("Eliminar producto?")) return

  await deleteProduct(id)

  await loadProducts()
}


function getStockColor(stock) {
  if (stock <= 5) return 'text-danger fw-bold'
  if (stock <= 15) return 'text-warning fw-bold'
  return 'text-success fw-bold'
}

function getStockColorClass(stock) {
  if (stock <= 5) return 'danger'
  if (stock <= 15) return 'warning'
  return 'success'
}

function handlePhoto(event) {
  const file = event.target.files[0]
  if (file) {
    form.value.image = file  
  }
}

</script>


<style scoped>
.product-icon {
  width: 40px;
  height: 40px;
  background-color: #f8f9fa;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #5c6873;
  border: 1px solid #ebedef;
}

.table thead th {
  background-color: #f9fafb;
  font-size: 0.75rem;
  text-transform: uppercase;
  color: #8a93a2;
  letter-spacing: 0.5px;
  padding: 12px 16px;
}

.rounded-circle {
  width: 32px;
  height: 32px;
  padding: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.shadow-none:focus {
  border-color: var(--cui-primary);
  box-shadow: 0 0 0 0.25rem rgba(50, 31, 219, 0.1) !important;
}

.product-img {
  width: 40px;
  height: 40px;
  object-fit: cover;
  border-radius: 8px;
  border: 1px solid #eee;
}
</style>