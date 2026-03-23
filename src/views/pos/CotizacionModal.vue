<template>

<CModal
  :visible="visible"
  size="xl"
  @close="$emit('close')"
>

<CModalHeader>
<CModalTitle>Nueva Cotización</CModalTitle>
</CModalHeader>

<CModalBody>

<CRow>

<!-- PRODUCTOS -->
<CCol md="7">

<CCard>

<CCardHeader>
Productos
</CCardHeader>

<CCardBody style="max-height:60vh; overflow:auto">

<CRow>

<CCol
v-for="p in products"
:key="p.id"
md="4"
class="mb-3"
>

<div
class="border rounded p-3 text-center product-card"
@click="addProduct(p)"
>

<div class="avatar-circle mb-2">
{{ p.name.charAt(0) }}
</div>

<div class="fw-bold">
{{ p.name }}
</div>

<div class="text-primary">
$ {{ p.price }}
</div>

</div>

</CCol>

</CRow>

</CCardBody>

</CCard>

</CCol>


<!-- CARRITO -->
<CCol md="5">

<CCard>

<CCardHeader>
Cotización
</CCardHeader>

<CCardBody style="max-height:60vh; overflow:auto">

<table class="table">

<thead>
<tr>
<th>Producto</th>
<th>Cant</th>
<th>Precio</th>
<th></th>
</tr>
</thead>

<tbody>

<tr v-for="item in cart" :key="item.id">

<td>{{ item.name }}</td>

<td>

<input
type="number"
v-model.number="item.qty"
min="1"
class="form-control form-control-sm"
/>

</td>

<td>$ {{ item.price }}</td>

<td>

<CButton
size="sm"
color="danger"
@click="remove(item.id)"
>
x
</CButton>

</td>

</tr>

</tbody>

</table>

</CCardBody>

<CCardFooter class="text-end">

<h5>Total: $ {{ total }}</h5>

</CCardFooter>

</CCard>

</CCol>

</CRow>

</CModalBody>


<CModalFooter>

<CButton
color="secondary"
@click="$emit('close')"
>
Cancelar
</CButton>

<CButton
color="primary"
@click="save"
:disabled="cart.length === 0"
>
Guardar Cotización
</CButton>

</CModalFooter>

</CModal>

</template>

<script setup>

import { ref, computed, onMounted } from "vue"
import { getProducts } from "@/services/productService"
import { createQuotation } from "@/services/quotationService"

const props = defineProps({
  visible:Boolean
})

const emit = defineEmits(["close","saved"])

const products = ref([])
const cart = ref([])

async function loadProducts(){

  const res = await getProducts()
  products.value = res.data

}

function addProduct(p){

  const exist = cart.value.find(i => i.id === p.id)

  if(exist){

    exist.qty++

  }else{

    cart.value.push({
      ...p,
      qty:1
    })

  }

}

function remove(id){

  cart.value = cart.value.filter(i=>i.id!==id)

}

const total = computed(()=>{

  return cart.value.reduce(
    (sum,i)=>sum + (i.price * i.qty),
    0
  ).toFixed(2)

})

async function save(){

  try{

    const payload = {

      items: cart.value.map(i=>({
        product_id: i.id,
        price: i.price,
        quantity: i.qty
      })),

      total: parseFloat(total.value)

    }

    console.log(payload)

    await createQuotation(payload)

    cart.value=[]

    emit("saved")
    emit("close")

  }catch(err){

    console.log(err.response.data)

  }

}

onMounted(loadProducts)

</script>


<style scoped>

.product-card{
cursor:pointer;
transition:0.2s;
}

.product-card:hover{
background:#f8f9fa;
transform:scale(1.03);
}

.avatar-circle{
width:45px;
height:45px;
border-radius:50%;
background:#0d6efd;
color:white;
display:flex;
align-items:center;
justify-content:center;
font-weight:bold;
margin:auto;
}

</style>