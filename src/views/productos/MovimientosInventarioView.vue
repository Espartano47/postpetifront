<template>
<div class="container-fluid fade-in">

<CRow class="mb-3">

<CCol md="4">
<CFormInput v-model="search" placeholder="Buscar producto..." />
</CCol>

<CCol md="3">
<CFormSelect v-model="tipo">
<option value="">Todos</option>
<option value="entrada">Entradas</option>
<option value="salida">Salidas</option>
<option value="ajuste">Ajustes</option>
</CFormSelect>
</CCol>

<CCol md="3">
<CFormInput type="date" v-model="fecha" />
</CCol>

<CCol md="2">
<CButton color="primary" @click="loadMovements">
Buscar
</CButton>
</CCol>

</CRow>


<CCard>

<CCardHeader>
Movimientos de Inventario
</CCardHeader>

<CCardBody>

<CTable hover responsive>

<CTableHead>

<CTableRow>
<CTableHeaderCell>Fecha</CTableHeaderCell>
<CTableHeaderCell>Producto</CTableHeaderCell>
<CTableHeaderCell>Tipo</CTableHeaderCell>
<CTableHeaderCell>Cantidad</CTableHeaderCell>
<CTableHeaderCell>Stock Antes</CTableHeaderCell>
<CTableHeaderCell>Stock Después</CTableHeaderCell>
<CTableHeaderCell>Referencia</CTableHeaderCell>
<CTableHeaderCell>Usuario</CTableHeaderCell>
</CTableRow>

</CTableHead>

<CTableBody>

<CTableRow v-for="m in movimientos" :key="m.id">

<CTableDataCell>{{ m.created_at }}</CTableDataCell>

<CTableDataCell>{{ m.product_name }}</CTableDataCell>

<CTableDataCell>

<CBadge
:color="badgeColor(m.type)"
>
{{ m.type }}
</CBadge>

</CTableDataCell>

<CTableDataCell>{{ m.quantity }}</CTableDataCell>

<CTableDataCell>{{ m.stock_before }}</CTableDataCell>

<CTableDataCell>{{ m.stock_after }}</CTableDataCell>

<CTableDataCell>{{ m.reference }}</CTableDataCell>

<CTableDataCell>{{ m.user_name }}</CTableDataCell>

</CTableRow>

</CTableBody>

</CTable>

</CCardBody>

</CCard>

</div>
</template>

<script setup>

import { ref, onMounted } from "vue"
import axios from "axios"

const movimientos = ref([])

const search = ref("")
const tipo = ref("")
const fecha = ref("")

async function loadMovements(){

const res = await axios.get("/inventory-movements",{
params:{
search:search.value,
type:tipo.value,
date:fecha.value
}
})

movimientos.value = res.data

}

function badgeColor(type){

if(type === "entrada") return "success"
if(type === "salida") return "danger"
if(type === "ajuste") return "warning"

return "secondary"

}

onMounted(()=>{
loadMovements()
})

</script>