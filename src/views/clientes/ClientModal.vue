<template>
  <CModal :visible="visible" @close="close" backdrop="static" alignment="center" size="lg">
    
    <CModalHeader class="border-0 pb-0">
      <CModalTitle class="fw-bold">
        {{ editing ? 'Actualizar Información' : 'Registrar Nuevo Cliente' }}
      </CModalTitle>
    </CModalHeader>

    <CModalBody class="px-4 py-4">
      <p class="text-muted mb-4 small">
        Completa los campos para {{ editing ? 'modificar' : 'crear' }} el perfil del cliente.
      </p>

      <CRow class="g-3">
        <CCol :md="12">
          <CFormLabel class="fw-semibold">Nombre Completo</CFormLabel>
          <CFormInput v-model="localForm.name" placeholder="Ej: Juan Pérez" class="py-2 shadow-none"/>
        </CCol>

        <CCol :md="6">
          <CFormLabel class="fw-semibold">Teléfono</CFormLabel>
          <CFormInput v-model="localForm.phone" placeholder="+1 (809) 000-0000" class="py-2 shadow-none"/>
        </CCol>

        <CCol :md="6">
          <CFormLabel class="fw-semibold">Correo Electrónico</CFormLabel>
          <CFormInput v-model="localForm.email" type="email" placeholder="cliente@correo.com" class="py-2 shadow-none"/>
        </CCol>
      </CRow>
    </CModalBody>

    <CModalFooter class="border-0 pt-0">
      <CButton color="light" @click="close">Cerrar</CButton>

      <CButton color="primary" class="shadow-sm fw-bold" @click="save">
        {{ editing ? 'Guardar Cambios' : 'Registrar Cliente' }}
      </CButton>
    </CModalFooter>

  </CModal>
</template>

<script setup>
import { ref, watch } from 'vue'

const props = defineProps({
  visible: Boolean,
  client: Object,
  editing: Boolean
})

const emit = defineEmits([
  'close',
  'save'
])

const localForm = ref({
  id: null,
  name: '',
  phone: '',
  email: ''
})

watch(
  () => props.client,
  (val) => {
    if (val) {
      localForm.value = { ...val }
    } else {
      localForm.value = {
        id: null,
        name: '',
        phone: '',
        email: ''
      }
    }
  },
  { immediate: true }
)

function close() {
  emit('close')
}

function save() {
  emit('save', localForm.value)
}
</script>