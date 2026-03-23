<script setup>
import { ref, computed, onMounted } from "vue"
import api from "../../services/api"

// --- ESTADOS ---
const purchases = ref([])
const products = ref([])
const suppliers = ref([])
const showModal = ref(false)

const initialForm = {
  supplier_id: "",
  invoice_number: "",
  status: "paid",
  items: []
}
const form = ref({ ...initialForm })

// --- COMPUTED ---
const total = computed(() => {
  return form.value.items.reduce((sum, item) => {
    const q = parseFloat(item.quantity) || 0
    const c = parseFloat(item.cost) || 0
    return sum + (q * c)
  }, 0).toFixed(2)
})

// --- LÓGICA DE FILAS (REGISTRO DE ENTRADA) ---
const addItem = () => {
  form.value.items.push({
    product_id: "",
    product_name: "",
    quantity: 1,
    cost: 0
  })
}

// Eliminar un producto específico del detalle
const removeItem = (index) => {
  if (form.value.items.length > 1) {
    form.value.items.splice(index, 1)
  } else {
    // Si es el último, mejor limpiamos los campos en lugar de borrar la fila
    form.value.items[index] = { product_id: "", product_name: "", quantity: 1, cost: 0 }
  }
}

const onProductSelect = (index) => {
  const selectedName = form.value.items[index].product_name
  const product = products.value.find(p => p.name === selectedName)
  if (product) {
    form.value.items[index].product_id = product.id
    form.value.items[index].cost = product.cost || 0
  }
}

// --- ACCIONES GENERALES ---
const openModal = () => {
  form.value = JSON.parse(JSON.stringify(initialForm))
  addItem()
  showModal.value = true
}

const savePurchase = async () => {
  try {
    const dataToSend = { ...form.value, total: total.value }
    await api.post("/purchases", dataToSend)
    showModal.value = false
    loadPurchases()
  } catch (e) { alert("Error al guardar") }
}

const loadPurchases = async () => { try { const res = await api.get("/purchases"); purchases.value = res.data; } catch(e){} }
const loadProducts = async () => { try { const res = await api.get("/productos"); products.value = res.data; } catch(e){} }
const loadSuppliers = async () => { try { const res = await api.get("/suppliers"); suppliers.value = res.data; } catch(e){} }

onMounted(() => {
  loadPurchases()
  loadProducts()
  loadSuppliers()
})
</script>

<template>
  <div class="container-fluid py-4">
    <div class="d-flex justify-content-end mb-4">
      <CButton color="primary" @click="openModal" class="shadow-sm px-4">
        <i class="cil-plus me-2"></i> Nueva Compra
      </CButton>
    </div>

    <CModal :visible="showModal" @close="showModal = false" size="xl" backdrop="static">
      <CModalHeader class="bg-light">
        <CModalTitle class="fw-bold text-dark">Detalle de Entrada de Inventario</CModalTitle>
      </CModalHeader>
      
      <CModalBody class="p-4">
        <CRow class="mb-4">
          <CCol md="4">
            <label class="form-label small fw-bold">Suplidor</label>
            <CFormSelect v-model="form.supplier_id" class="border-2">
              <option value="">Seleccione...</option>
              <option v-for="s in suppliers" :key="s.id" :value="s.id">{{ s.name }}</option>
            </CFormSelect>
          </CCol>
          <CCol md="4">
            <label class="form-label small fw-bold">Número de Factura</label>
            <CFormInput v-model="form.invoice_number" class="border-2" placeholder="000-000" />
          </CCol>
          <CCol md="4">
            <label class="form-label small fw-bold">Estado</label>
            <CFormSelect v-model="form.status" class="border-2">
              <option value="paid">Pagado</option>
              <option value="pending">Pendiente</option>
            </CFormSelect>
          </CCol>
        </CRow>

        <div class="d-flex justify-content-between align-items-center mb-2">
          <h6 class="fw-bold mb-0">Productos en esta factura</h6>
          <CButton color="dark" size="sm" variant="outline" @click="addItem">
            + Añadir Fila
          </CButton>
        </div>

        <div class="table-responsive border rounded shadow-sm bg-white">
          <table class="table align-middle mb-0">
            <thead class="bg-light small fw-bold">
              <tr>
                <th width="45%">Producto (Buscador)</th>
                <th width="15%" class="text-center">Cantidad</th>
                <th width="15%" class="text-center">Costo Unitario</th>
                <th width="15%" class="text-end">Subtotal</th>
                <th width="10%" class="text-center">Acción</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(item, index) in form.items" :key="index">
                <td>
                  <input 
                    list="prodList" 
                    v-model="item.product_name" 
                    @change="onProductSelect(index)"
                    class="form-control border-0 bg-light-focus"
                    placeholder="Buscar producto..."
                  >
                  <datalist id="prodList">
                    <option v-for="p in products" :key="p.id" :value="p.name" />
                  </datalist>
                </td>
                <td>
                  <CFormInput type="number" v-model.number="item.quantity" class="text-center border-0 border-bottom" />
                </td>
                <td>
                  <CFormInput type="number" v-model.number="item.cost" class="text-end border-0 border-bottom" />
                </td>
                <td class="text-end fw-bold">
                  $ {{ (item.quantity * item.cost).toFixed(2) }}
                </td>
                <td class="text-center">
                  <CButton 
                    color="link" 
                    class="text-danger p-0" 
                    title="Eliminar este producto"
                    @click="removeItem(index)"
                  >
                  awdwad
                    <i class="cil-trash" style="font-size: 1.2rem;"></i>
                  </CButton>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="mt-4 p-3 bg-light rounded d-flex justify-content-between align-items-center">
          <span class="text-muted">Cantidad de productos: <strong>{{ form.items.length }}</strong></span>
          <div class="text-end">
            <p class="mb-0 small text-uppercase text-secondary">Total Facturado</p>
            <h2 class="fw-bold text-primary mb-0">$ {{ total }}</h2>
          </div>
        </div>
      </CModalBody>

      <CModalFooter class="bg-light border-0">
        <CButton color="secondary" variant="ghost" @click="showModal = false">Cancelar</CButton>
        <CButton color="primary" @click="savePurchase" class="px-5 shadow">Registrar Entrada</CButton>
      </CModalFooter>
    </CModal>
  </div>
</template>

<style scoped>
.bg-light-focus:focus {
  background-color: #fff !important;
  border-bottom: 2px solid #321fdb !important;
  box-shadow: none;
}
.table td { padding: 0.75rem 0.5rem; }
</style>