<template>

<CRow>

<CCol>

<CCard>

<CCardHeader class="d-flex justify-content-between">

<h5 class="mb-0">Cotizaciones</h5>

<CButton color="primary" @click="openModal">
Nueva Cotización
</CButton>

</CCardHeader>

<CCardBody>

<table class="table">

<thead>
<tr>
<th>ID</th>
<th>Cliente</th>
<th>Total</th>
<th>Fecha</th>
<th>Acciones</th>
</tr>
</thead>

<tbody>

<tr v-for="q in quotations" :key="q.id">

<td>{{ q.id }}</td>

<td>{{ q.client_name || "Consumidor Final" }}</td>

<td>$ {{ q.total }}</td>

<td>{{ q.created_at }}</td>

<td>

<CButton size="sm" color="danger" @click="remove(q.id)">
Eliminar
</CButton>

</td>

</tr>

</tbody>

</table>

</CCardBody>

</CCard>

</CCol>

</CRow>

<CotizacionModal
:visible="showModal"
@close="showModal=false"
@saved="load"
/>

</template>

<script setup>

import { ref, onMounted } from "vue"
import { getQuotations, deleteQuotation } from "@/services/quotationService"
import CotizacionModal from "./CotizacionModal.vue"

const quotations = ref([])
const showModal = ref(false)

async function load(){

  const res = await getQuotations()

  quotations.value = res.data

}

function openModal(){

  showModal.value = true

}

async function remove(id){

  if(!confirm("Eliminar cotización?")) return

  await deleteQuotation(id)

  load()

}

onMounted(load)

</script>