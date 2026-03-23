<template>
  <CRow class="justify-content-center">
    <CCol :xs="12">
      <CCard class="border-0 shadow-sm rounded-3 panel-fade-in">
        <CCardHeader class="bg-white border-bottom py-3 px-4 d-flex justify-content-between align-items-center">
          <div>
            <h5 class="mb-0 fw-bold text-dark">Registro de Ventas</h5>
            <p class="text-muted small mb-0">Gestión de comprobantes y auditoría de transacciones.</p>
          </div>
          <CButton color="dark" size="sm" class="fw-bold px-3 shadow-sm">
            <CIcon icon="cil-print" class="me-2" /> Reporte Global
          </CButton>
        </CCardHeader>

        <CCardBody class="p-0">
          <div class="p-3 bg-light d-flex justify-content-between align-items-center border-bottom">
            <CInputGroup size="sm" style="max-width: 350px;">
              <CInputGroupText class="bg-white border-end-0">
                <CIcon icon="cilMagnifyingGlass" />
              </CInputGroupText>
              <CFormInput 
                v-model="search" 
                @input="loadSales" 
                placeholder="Buscar por cliente o factura..." 
                class="border-start-0 shadow-none"
              />
            </CInputGroup>
            <div class="d-flex align-items-center gap-3">
              <span class="small text-muted fw-bold text-uppercase">Registros:</span>
              <CFormSelect v-model.number="limit" @change="loadSales" size="sm" class="w-auto border-0 shadow-sm">
                <option :value="10">10</option>
                <option :value="20">20</option>
              </CFormSelect>
            </div>
          </div>

          <CTable align="middle" hover responsive class="mb-0 compact-table">
            <CTableHead class="table-light">
              <CTableRow class="text-uppercase extra-small text-muted fw-bolder">
                <CTableHeaderCell class="ps-4">Folio</CTableHeaderCell>
                <CTableHeaderCell>Fecha / Hora</CTableHeaderCell>
                <CTableHeaderCell>Cliente</CTableHeaderCell>
                <CTableHeaderCell>Cajero</CTableHeaderCell>
                <CTableHeaderCell>Tipo</CTableHeaderCell>
                <CTableHeaderCell class="text-end">Total</CTableHeaderCell>
                <CTableHeaderCell class="text-center">Detalle</CTableHeaderCell>
              </CTableRow>
            </CTableHead>

            <CTableBody>
              <CTableRow v-for="sale in sales" :key="sale.id" class="main-row">
                <CTableDataCell class="ps-4">
                  <span class="fw-mono text-primary fw-bold">#{{ String(sale.id).padStart(6, '0') }}</span>
                </CTableDataCell>
                <CTableDataCell class="small text-muted">
                  {{ sale.fecha || '09 Mar, 2026' }} <br/>
                  <span class="extra-small opacity-50">10:45 AM</span>
                </CTableDataCell>
                <CTableDataCell>
                  <div class="fw-semibold text-dark">{{ sale.customer_name || 'Consumidor Final' }}</div>
                </CTableDataCell>
                <CTableDataCell class="text-muted small">{{ sale.usuario || 'N/A' }}</CTableDataCell>
                <CTableDataCell>
                  <span :class="sale.tipo === 'Crédito' ? 'status-pill-warning' : 'status-pill-success'">
                    {{ sale.tipo }}
                  </span>
                </CTableDataCell>
                <CTableDataCell class="text-end fw-bold text-dark font-monospace">
                  ${{ sale.total.toFixed(2) }}
                </CTableDataCell>
                <CTableDataCell class="text-center">
                  <CButton 
                    variant="ghost" 
                    size="sm" 
                    color="primary" 
                    class="p-1 fw-bold"
                    @click="showSaleDetail(sale)"
                  >
                    <CIcon icon="cil-external-link" />
                  </CButton>
                </CTableDataCell>
              </CTableRow>
            </CTableBody>
          </CTable>

          <div class="p-3 border-top d-flex justify-content-between align-items-center">
             <div class="small text-muted">Página {{ page }} de {{ totalPages }}</div>
             <CPagination size="sm" class="mb-0">
                <CPaginationItem :disabled="page === 1" @click="page-- && loadSales()" class="cursor-pointer">Ant.</CPaginationItem>
                <CPaginationItem active class="bg-dark border-dark">{{ page }}</CPaginationItem>
                <CPaginationItem :disabled="page === totalPages" @click="page++ && loadSales()" class="cursor-pointer">Sig.</CPaginationItem>
             </CPagination>
          </div>
        </CCardBody>
      </CCard>
    </CCol>

    <CModal :visible="detailVisible" @close="detailVisible = false" size="lg" alignment="center" backdrop="static">
      <CModalHeader class="border-0 bg-light py-3">
        <CModalTitle class="fw-bold d-flex align-items-center text-dark">
          <CIcon icon="cil-description" class="me-2 text-primary" />
          Comprobante de Venta #{{ String(selectedSale?.id).padStart(6, '0') }}
        </CModalTitle>
      </CModalHeader>
      
      <CModalBody class="p-4 bg-white" v-if="selectedSale">
        <CRow class="mb-4">
          <CCol sm="6">
            <div class="text-muted small text-uppercase fw-bold mb-1">Cliente</div>
            <h5 class="fw-bold text-dark mb-0">{{ selectedSale.customer_name || 'Consumidor Final' }}</h5>
            <p class="small text-muted mb-0">RNC/Cédula: No especificado</p>
          </CCol>
          <CCol sm="6" class="text-sm-end mt-3 mt-sm-0">
            <div class="text-muted small text-uppercase fw-bold mb-1">Tipo de Operación</div>
            <CBadge :color="selectedSale.tipo === 'Crédito' ? 'warning' : 'success'" shape="pill" class="px-3">
              {{ selectedSale.tipo }}
            </CBadge>
            <div class="mt-2 small text-muted font-monospace">{{ selectedSale.fecha || '09/03/2026' }}</div>
          </CCol>
        </CRow>

        <div class="table-responsive rounded-3 border">
          <CTable align="middle" striped hover class="mb-0">
            <CTableHead class="table-dark small">
              <CTableRow>
                <CTableHeaderCell class="ps-3">Descripción del Producto</CTableHeaderCell>
                <CTableHeaderCell class="text-center">Cant.</CTableHeaderCell>
                <CTableHeaderCell class="text-end">Precio</CTableHeaderCell>
                <CTableHeaderCell class="text-end pe-3">Subtotal</CTableHeaderCell>
              </CTableRow>
            </CTableHead>
            <CTableBody>
              <CTableRow v-for="item in selectedSale.items" :key="item.id">
                <CTableDataCell class="ps-3 small fw-semibold text-dark">{{ item.name }}</CTableDataCell>
                <CTableDataCell class="text-center font-monospace">{{ item.cantidad }}</CTableDataCell>
                <CTableDataCell class="text-end text-muted small">${{ item.price.toFixed(2) }}</CTableDataCell>
                <CTableDataCell class="text-end pe-3 fw-bold font-monospace">${{ (item.price * item.cantidad).toFixed(2) }}</CTableDataCell>
              </CTableRow>
            </CTableBody>
          </CTable>
        </div>

        <CRow class="justify-content-end mt-4">
          <CCol sm="5">
            <div class="d-flex justify-content-between mb-2">
              <span class="text-muted small fw-bold">Subtotal:</span>
              <span class="fw-bold">${{ selectedSale.total.toFixed(2) }}</span>
            </div>
            <div class="d-flex justify-content-between mb-2 pb-2 border-bottom">
              <span class="text-muted small fw-bold">ITBIS (18%):</span>
              <span class="fw-bold">$0.00</span>
            </div>
            <div class="d-flex justify-content-between">
              <span class="h6 fw-bolder text-dark">TOTAL NETO:</span>
              <span class="h5 fw-bolder text-primary font-monospace">${{ selectedSale.total.toFixed(2) }}</span>
            </div>
          </CCol>
        </CRow>
      </CModalBody>

      <CModalFooter class="bg-light border-0">
        <CButton color="secondary" variant="ghost" @click="detailVisible = false" class="fw-bold text-muted">Cerrar</CButton>
        <CButton color="info" class="text-white fw-bold px-4 rounded-pill">
          <CIcon icon="cil-print" class="me-2" /> Imprimir Recibo
        </CButton>
        <CButton color="primary" class="fw-bold px-4 rounded-pill shadow-sm">
          <CIcon icon="cil-envelope-closed" class="me-2" /> Enviar por Correo
        </CButton>
      </CModalFooter>
    </CModal>
  </CRow>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { getSales } from '@/services/ventaService'

const sales = ref([])
const page = ref(1)
const limit = ref(10)
const total = ref(0)
const search = ref('')

const detailVisible = ref(false)
const selectedSale = ref(null)

const totalPages = computed(() => Math.ceil(total.value / limit.value))

async function loadSales() {
  const res = await getSales(page.value, limit.value, search.value)
  sales.value = res.data.ventas
  total.value = res.data.total
}

// Función para abrir el Popup
const showSaleDetail = (sale) => {
  selectedSale.value = sale
  detailVisible.value = true
}

onMounted(loadSales)
</script>

<style scoped>
.panel-fade-in { animation: fadeIn 0.4s ease-out; }
@keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }

.compact-table th { padding: 12px 8px; font-size: 0.65rem; letter-spacing: 0.05em; }
.main-row td { padding: 14px 8px; border-bottom: 1px solid #f1f5f9; }
.fw-mono { font-family: 'JetBrains Mono', monospace; font-size: 0.85rem; }
.font-monospace { font-family: 'SFMono-Regular', Consolas, monospace; }

.status-pill-success, .status-pill-warning {
  padding: 3px 10px; border-radius: 4px; font-size: 0.7rem; font-weight: 700; text-transform: uppercase;
}
.status-pill-success { background: #e6fffa; color: #234e52; border: 1px solid #b2f5ea; }
.status-pill-warning { background: #fffaf0; color: #744210; border: 1px solid #feebc8; }

:deep(.modal-content) { border-radius: 12px; border: none; box-shadow: 0 10px 30px rgba(0,0,0,0.1); }
.cursor-pointer { cursor: pointer; }
</style>