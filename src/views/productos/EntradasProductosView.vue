<template>
<div class="container-fluid fade-in">

<CRow>

<!-- DATOS DE COMPRA -->
<CCol md="4">

<CCard>
<CCardHeader>Datos de la Compra</CCardHeader>

<CCardBody>

<CFormSelect v-model="form.supplier_id" class="mb-3">
<option value="">Seleccione proveedor</option>
<option v-for="s in suppliers" :key="s.id" :value="s.id">
{{ s.name }}
</option>
</CFormSelect>

<CFormInput
v-model="form.invoice_number"
label="Número de Factura"
class="mb-3"
/>

<CFormSelect v-model="form.status" class="mb-3">
<option value="paid">Pagado</option>
<option value="pending">Pendiente</option>
</CFormSelect>

</CCardBody>
</CCard>

</CCol>


<!-- BUSCAR PRODUCTOS -->
<CCol md="8">

<CCard>

<CCardHeader>Agregar Productos</CCardHeader>

<CCardBody>

<CInputGroup class="mb-3">

<CFormInput
v-model="search"
placeholder="Buscar producto..."
/>

<CButton @click="addProduct">
Agregar
</CButton>

</CInputGroup>


<!-- LISTA DE PRODUCTOS -->
<CTable hover responsive>

<CTableHead>

<CTableRow>
<CTableHeaderCell>Producto</CTableHeaderCell>
<CTableHeaderCell width="120">Cantidad</CTableHeaderCell>
<CTableHeaderCell width="150">Costo</CTableHeaderCell>
<CTableHeaderCell width="150">Total</CTableHeaderCell>
<CTableHeaderCell width="80"></CTableHeaderCell>
</CTableRow>

</CTableHead>

<CTableBody>

<CTableRow v-for="item in items" :key="item.product_id">

<CTableDataCell>
{{ item.name }}
</CTableDataCell>

<CTableDataCell>

<CFormInput
type="number"
v-model.number="item.quantity"
/>

</CTableDataCell>

<CTableDataCell>

<CFormInput
type="number"
v-model.number="item.cost"
/>

</CTableDataCell>

<CTableDataCell>

$ {{ (item.quantity * item.cost).toFixed(2) }}

</CTableDataCell>

<CTableDataCell>

<CButton
color="danger"
size="sm"
@click="removeItem(item.product_id)"
>
Eliminar
</CButton>

</CTableDataCell>

</CTableRow>

</CTableBody>

</CTable>

</CCardBody>

</CCard>

</CCol>

</CRow>


<!-- TOTAL Y GUARDAR -->
<CRow class="mt-3">

<CCol md="12">

<CCard>

<CCardBody class="d-flex justify-content-between align-items-center">

<h4>Total Compra: $ {{ total.toFixed(2) }}</h4>

<CButton
color="primary"
size="lg"
@click="savePurchase"
>
Guardar Entrada
</CButton>

</CCardBody>

</CCard>

</CCol>

</CRow>

</div>
</template>

<script setup>

import { ref, computed } from "vue"

const suppliers = ref([])
const items = ref([])
const search = ref("")

const form = ref({
supplier_id: "",
invoice_number: "",
status: "paid"
})

const total = computed(() =>
items.value.reduce((sum, i) => sum + i.quantity * i.cost, 0)
)

function addProduct(product){

const exists = items.value.find(i => i.product_id === product.id)

if(exists){
exists.quantity++
return
}

items.value.push({
product_id: product.id,
name: product.name,
quantity: 1,
cost: product.cost || 0
})

}

function removeItem(id){

items.value = items.value.filter(i => i.product_id !== id)

}

function savePurchase(){

const payload = {
...form.value,
items: items.value
}

console.log(payload)

}

</script>