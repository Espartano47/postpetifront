<template>
  <CRow class="g-4">
    <CCol lg="8">
      <CCard class="shadow-sm border-0 h-100">
        <CCardHeader class="bg-white border-0 pt-4 pb-0">
          <div class="d-flex justify-content-between align-items-center">
            <h5 class="fw-bold mb-0 text-dark">Catálogo de Productos</h5>
            <CBadge color="primary" shape="rounded-pill">{{ filteredProducts.length }} items</CBadge>
          </div>
          <CInputGroup class="mt-3 shadow-sm border rounded">
            <CInputGroupText class="bg-white border-0">
              <CIcon icon="cilMagnifyingGlass" />
            </CInputGroupText>
            <CFormInput 
            v-model="search" 
            placeholder="Buscar producto..." 
            class="border-0 py-2 shadow-none"
            @keyup.enter="handleBarcodeSearch"
          />
          </CInputGroup>
        </CCardHeader>

        <CCardBody class="pt-4">
          <div style="max-height: 72vh; overflow-y: auto;" class="pe-2 custom-scroll">
            <CRow class="g-3">

              <CCol v-for="product in filteredProducts" :key="product.id" sm="6" md="4" lg="3">
                <div 
                  class="product-card h-100 p-3 text-center border rounded-3 position-relative transition-all"
                  @click="addToCart(product)"
                >

                  <!-- Imagen del producto -->
                  <div class="product-image mb-3 mx-auto shadow-sm">
                    <img
                      :src="product.image ? apiUrl + product.image : defaultImage"
                      @error="onImageError"
                    />
                  </div>

                  <h6 class="fw-semibold text-truncate mb-1">
                    {{ product.name }}
                  </h6>

                  <span class="text-primary fw-bold">
                    $ {{ product.price.toFixed(2) }}
                  </span>

                  <div class="card-overlay rounded-3">
                    <CIcon icon="cil-plus" size="xl" class="text-white" />
                  </div>

                </div>
              </CCol>

            </CRow>
          </div>
        </CCardBody>
      </CCard>
    </CCol>

    <CCol lg="4">
      <CCard class="shadow-lg border-0 bg-light h-100">
        <CCardHeader class="bg-dark text-white border-0 py-3 d-flex justify-content-between align-items-center">
          <h5 class="mb-0 fw-bold"><CIcon icon="cil-receipt" class="me-2" />Facturación</h5>
          <CBadge :color="saleConfig.type === 'credito' ? 'warning' : 'success'">
            {{ saleConfig.type.toUpperCase() }}
          </CBadge>
        </CCardHeader>

        <CCardBody class="d-flex flex-column p-4">
          
          <div class="mb-3 position-relative" id="customer-search-container">
            <CFormLabel class="small fw-bold text-uppercase text-muted mb-1 d-flex justify-content-between">
              Cliente 
              <span v-if="clientRequired" class="text-danger">* Requerido</span>
            </CFormLabel>
            
            <CInputGroup size="sm" class="shadow-sm border rounded overflow-hidden">

            <CInputGroupText class="bg-white border-0">
              <CIcon icon="cilUser" />
            </CInputGroupText>

            <CFormInput 
              v-model="customerSearch" 
              placeholder="Nombre o RNC..." 
              class="border-0 py-2 shadow-none"
              @focus="showCustomerDropdown = true"
              :class="{'is-invalid': clientError && saleConfig.clientId === null}"
            />

            <!-- BOTON NUEVO CLIENTE -->
            <CButton
              color="primary"
              variant="ghost"
              @click="openClientModal"
            >
              <CIcon icon="cilUserFollow"/>
            </CButton>

            <CButton v-if="saleConfig.clientId" color="light" variant="ghost" @click="resetCustomer">
              <CIcon icon="cil-x" />
            </CButton>

          </CInputGroup>

            <div v-if="showCustomerDropdown && filteredCustomers.length > 0" class="customer-dropdown shadow-lg border rounded-3 bg-white">
              <div 
                v-for="c in filteredCustomers" 
                :key="c.id" 
                class="customer-option p-2 border-bottom"
                @click="selectCustomer(c)"
              >
                <div class="fw-bold small">{{ c.name }}</div>
                <div class="text-muted extra-small">
                  {{ c.rnc ? 'RNC: ' + c.rnc : 'Sin RNC' }}
                </div>
              </div>
            </div>
            
            <small v-if="clientError" class="text-danger extra-small fw-bold mt-1 d-block">
              {{ taxValidationError ? 'Este comprobante requiere un cliente con RNC.' : 'Para crédito seleccione un cliente.' }}
            </small>
          </div>

          <div class="mb-3">
            <CFormLabel class="small fw-bold text-uppercase text-muted mb-1">Comprobante (NCF)</CFormLabel>
            <CFormSelect v-model="saleConfig.ncfType" size="sm" class="border-0 shadow-sm py-2">
              <option value="B02">Factura de Consumo (B02)</option>
              <option value="B01">Crédito Fiscal (B01)</option>
              <option value="B15">Gubernamental (B15)</option>
            </CFormSelect>
          </div>

          <div class="flex-grow-1 overflow-auto mb-3 px-1 border-top border-bottom py-2 custom-scroll" style="min-height: 180px; max-height: 200px;">
  
          <div v-if="cart.length === 0" class="text-center mt-4 text-muted opacity-50">
            <p class="small">Ticket vacío</p>
          </div>

  <div
    v-for="(item, index) in cart"
    :key="item.id"
    class="cart-item bg-white rounded shadow-sm mb-2 p-2 position-relative border"
  >

    <CButton
      color="light"
      size="sm"
      class="btn-remove rounded-circle border"
      @click="removeFromCart(index)"
    >
      <CIcon icon="cilXCircle" class="text-danger"/>
    </CButton>

    <div class="d-flex align-items-center">

      <!-- Imagen del producto -->
      <div class="cart-product-img me-2">
        <img
          :src="item.image ? apiUrl + item.image : defaultImage"
          @error="onImageError"
        />
      </div>

      <div class="flex-grow-1">

        <div class="d-flex justify-content-between">
          <span class="fw-bold small text-truncate pe-3">
            {{ item.name }}
          </span>

          <span class="text-primary fw-bold small">
            $ {{ (item.qty * item.price).toFixed(2) }}
          </span>
        </div>

        <div class="d-flex justify-content-between align-items-center mt-1">
          
          <span class="text-muted extra-small">
            $ {{ item.price.toFixed(2) }}
          </span>

          <div class="qty-control d-flex align-items-center bg-light rounded-pill border">
            <CButton size="sm" variant="ghost" class="py-0 px-2" @click="updateQty(item, -1)">-</CButton>

            <input 
              type="number" 
              v-model.number="item.qty" 
              class="qty-mini-input text-center fw-bold"
              @change="validateQty(item)"
            >

            <CButton size="sm" variant="ghost" class="py-0 px-2" @click="updateQty(item, 1)">+</CButton>
          </div>

        </div>

      </div>

    </div>

  </div>

</div>

          <div class="billing-options mb-3">
            <CRow class="g-2">
              <CCol :xs="6">
                <CFormLabel class="small fw-bold text-muted text-uppercase">Condición</CFormLabel>
                <CFormSelect v-model="saleConfig.type" size="sm" class="border-0 shadow-sm py-2">
                  <option value="contado">Contado</option>
                  <option value="credito">Crédito</option>
                </CFormSelect>
              </CCol>

              <CCol :xs="6" v-if="saleConfig.type === 'contado'">
                <CFormLabel class="small fw-bold text-muted text-uppercase">Método</CFormLabel>
                <CFormSelect v-model="saleConfig.paymentMethod" size="sm" class="border-0 shadow-sm py-2">
                  <option value="efectivo">Efectivo</option>
                  <option value="tarjeta">Tarjeta</option>
                  <option value="transferencia">Transf.</option>
                </CFormSelect>
              </CCol>
            </CRow>
          </div>

          <div class="mt-auto pt-2 border-top">
            <div class="d-flex justify-content-between mb-1 text-muted extra-small">
              <span>Subtotal</span>
              <span>$ {{ subtotal.toFixed(2) }}</span>
            </div>
            <div class="d-flex justify-content-between mb-2 text-muted extra-small">
              <span>ITBIS (18%)</span>
              <span>$ {{ tax.toFixed(2) }}</span>
            </div>
            <div class="d-flex justify-content-between mb-3">
              <h4 class="fw-bolder text-primary mb-0">Total</h4>
              <h4 class="fw-bolder text-primary mb-0">$ {{ total.toFixed(2) }}</h4>
            </div>

            <CButton
              :color="saleConfig.type === 'credito' ? 'warning' : 'primary'"
              size="lg"
              class="w-100 shadow py-3 fw-bold text-white d-flex justify-content-between align-items-center px-4"
              :disabled="cart.length === 0 || clientError"
              @click="handleCheckout"
            >
              <span>{{ saleConfig.type === 'credito' ? 'REGISTRAR CRÉDITO' : 'COBRAR VENTA' }}</span>
              <CIcon icon="cil-arrow-right" />
            </CButton>
          </div>
        </CCardBody>
      </CCard>
    </CCol>
  </CRow>
  <ClientModal
  :visible="showClientModal"
  :client="selectedClient"
  :editing="editingClient"
  @close="showClientModal=false"
  @save="saveClient"
/>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted,nextTick } from 'vue'
import { useClienteStore } from '@/stores/clientStore'
import { getProducts, createProduct, updateProduct, deleteProduct } from "@/services/productService"
import { createVenta } from "@/services/ventaService"
import api from "@/services/api"
import ClientModal from '@/views/clientes/ClientModal.vue'
import { toast } from "vue3-toastify"

const apiUrl = api.defaults.baseURL

const defaultImage =
  "https://tse3.mm.bing.net/th/id/OIP.uUMd1eqBlorYKL8eUAYSEAAAAA?rs=1&pid=ImgDetMain&o=7&rm=3"

function onImageError(e) {
  e.target.src = defaultImage
}




const showClientModal = ref(false)
const editingClient = ref(false)
const selectedClient = ref(null)



function openClientModal() {
  editingClient.value = false
  selectedClient.value = null
  showClientModal.value = true
}




async function saveClient(data) {

  const newClient = await clienteStore.createCliente(data)

  showClientModal.value = false

  // refrescar lista
  await clienteStore.fetchClientes(true)

  // seleccionarlo automáticamente
  const created = clienteStore.clients.find(c => c.id === newClient?.id)

  if(created){
    selectCustomer(created)
  }

}


const clienteStore = useClienteStore()

// --- ESTADOS ---
const search = ref('')
const customerSearch = ref('')
const showCustomerDropdown = ref(false)
const cart = ref([])

const saleConfig = ref({
  type: 'contado',
  paymentMethod: 'efectivo',
  clientId: null,
  ncfType: 'B02'
})
const customers = computed(() => clienteStore.clients)

const products = ref([])

// --- CARGA INICIAL ---
async function loadProducts() {
  const res = await getProducts()
  console.log(res.data)  // <- revisar aquí
  products.value = res.data
}

onMounted(() => {
  loadProducts()
  clienteStore.fetchClientes(true)
  nextTick(() => {
    const input = document.querySelector('.header-search-input'); // o usa una clase propia
    if(input) input.focus();
  });
})


function handleBarcodeSearch() {
  // 1. Verificamos si hay productos que coincidan con lo que escribió el lector
  const found = filteredProducts.value;

  if (found.length === 1) {
    // 2. Si solo hay una coincidencia exacta, lo añadimos
    addToCart(found[0]);
    
    // 3. Limpiamos el buscador para la siguiente lectura
    search.value = '';
  } else if (found.length > 1) {
    // Opcional: Si hay varios, podrías elegir el primero o no hacer nada
    // para que el usuario elija manualmente.
    console.log("Múltiples coincidencias, por favor sea más específico.");
  } else {
    console.warn("Producto no encontrado.");
  }
}


// --- LÓGICA DE CLIENTES (AUTOCOMPLETE) ---

const filteredCustomers = computed(() => {
  const query = customerSearch.value.toLowerCase()
  if (!query || saleConfig.value.clientId) return []
  return customers.value.filter(c => 
    c.name.toLowerCase().includes(query) || (c.rnc && c.rnc.includes(query))
  ).slice(0, 8)
})

function selectCustomer(customer) {
  saleConfig.value.clientId = customer.id
  customerSearch.value = customer.name
  showCustomerDropdown.value = false
}

function resetCustomer() {
  saleConfig.value.clientId = null
  customerSearch.value = ''
}

// --- VALIDACIONES DE NEGOCIO ---

const clientRequired = computed(() => {
  return saleConfig.value.type === 'credito' || ['B01', 'B15'].includes(saleConfig.value.ncfType)
})

const taxValidationError = computed(() => {
  if (['B01', 'B15'].includes(saleConfig.value.ncfType)) {
    const customer = customers.value.find(c => c.id === saleConfig.value.clientId)
    return !customer || !customer.rnc
  }
  return false
})

const clientError = computed(() => {
  if (!clientRequired.value) return false
  if (!saleConfig.value.clientId) return true
  return taxValidationError.value
})

// --- CÁLCULOS ---

const filteredProducts = computed(() => {
  return products.value.filter(p => p.name.toLowerCase().includes(search.value.toLowerCase()))
})

const total = computed(() => cart.value.reduce((sum, i) => sum + (i.price * i.qty), 0))
const subtotal = computed(() => total.value / 1.18)
const tax = computed(() => total.value - subtotal.value)

// --- ACCIONES ---

function addToCart(product) {
  if (product.stock <= 0) {
    alert(`El producto "${product.name}" no tiene stock disponible.`)
    return
  }

  const item = cart.value.find(i => i.id === product.id)
  
  if (item) {
    if (item.qty + 1 > product.stock) {
      alert(`No hay suficiente stock de "${product.name}".`)
      return
    }
    item.qty++
  } else {
    cart.value.push({ ...product, qty: 1 })
  }
}

function removeFromCart(index) { cart.value.splice(index, 1) }

function updateQty(item, amount) {
  const product = products.value.find(p => p.id === item.id)
  if (!product) return

  const newQty = item.qty + amount
  if (newQty < 1) return
  if (newQty > product.stock) {
    alert(`No hay suficiente stock de "${product.name}". Stock disponible: ${product.stock}`)
    return
  }
  item.qty = newQty
}


function validateQty(item) {
  const product = products.value.find(p => p.id === item.id)
  if (!product) return

  if (!item.qty || item.qty < 1) item.qty = 1
  if (item.qty > product.stock) {
    alert(`No hay suficiente stock de "${product.name}". Stock disponible: ${product.stock}`)
    item.qty = product.stock
  }
}

async function handleCheckout() {
  if (clientError.value) return

  if (cart.value.length === 0) {
    alert("El carrito está vacío")
    return
  }

  try {
    //  Armar payload según tu modelo SaleCreate
    const payload = {
      items: cart.value.map(i => ({
        id: i.id,
        name: i.name,
        price: i.price,
        cantidad: i.qty
      })),
      total: total.value,
      tipo: saleConfig.value.type,
      cliente_id: saleConfig.value.clientId
    }

    //  Llamar a la API
    const res = await createVenta(payload)

    //  Mensaje de éxito
    toast.success(`Factura ${saleConfig.value.ncfType} registrada con éxito. ID: ${res.data.sale_id}`)

    //  Limpiar carrito y resetear configuraciones
    cart.value = []
    resetCustomer()
    saleConfig.value.ncfType = 'B02'
    saleConfig.value.type = 'contado'
    saleConfig.value.paymentMethod = 'efectivo'

  } catch (error) {
    console.error("Error registrando venta:", error)
    alert("No se pudo registrar la venta. Revisa la consola.")
  }
}

// CERRAR DROPDOWN AL CLICAR FUERA
const closeDropdown = (e) => {
  if (!e.target.closest('#customer-search-container')) showCustomerDropdown.value = false
}
onMounted(() => document.addEventListener('click', closeDropdown))
onUnmounted(() => document.removeEventListener('click', closeDropdown))

</script>

<style scoped>
.custom-scroll::-webkit-scrollbar { width: 5px; }
.custom-scroll::-webkit-scrollbar-thumb { background: #ccc; border-radius: 10px; }

.product-card { cursor: pointer; background: white; transition: 0.2s; border-color: #f0f0f0 !important; }
.product-card:hover { transform: translateY(-4px); box-shadow: 0 10px 20px rgba(0,0,0,0.08); border-color: var(--cui-primary) !important; }

.avatar-circle { width: 45px; height: 45px; background: #f0f2f5; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: bold; color: #321fdb; }

.card-overlay { position: absolute; top: 0; left: 0; width: 100%; height: 100%; background: rgba(50, 31, 219, 0.7); display: flex; align-items: center; justify-content: center; opacity: 0; border-radius: 8px; }
.product-card:hover .card-overlay { opacity: 1; }

.customer-dropdown { position: absolute; top: 100%; left: 0; right: 0; z-index: 1000; max-height: 200px; overflow-y: auto; }
.customer-option { cursor: pointer; transition: 0.2s; }
.customer-option:hover { background: #f8f9fa; color: #321fdb; }

.btn-remove { position: absolute; top: -5px; right: -5px; width: 22px; height: 22px; display: flex; align-items: center; justify-content: center; background: white !important; border: 1px solid #ddd; opacity: 0; padding: 0; }
.cart-item:hover .btn-remove { opacity: 1; }

.qty-mini-input { width: 40px; border: none; background: transparent; font-size: 0.85rem; outline: none; }
.extra-small { font-size: 0.7rem; }


.product-image{
  width:70px;
  height:70px;
  border-radius:12px;
  overflow:hidden;
}

.product-image img{
  width:100%;
  height:100%;
  object-fit:cover;
}


.cart-product-img{
  width:38px;
  height:38px;
  border-radius:8px;
  overflow:hidden;
  border:1px solid #eee;
}

.cart-product-img img{
  width:100%;
  height:100%;
  object-fit:cover;
}
</style>