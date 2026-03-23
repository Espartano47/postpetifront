<template>
  <CRow class="justify-content-center">
    <CCol lg="10" xl="8">
      <CCard class="shadow-sm border-0">
        <CCardHeader class="bg-white border-0 py-3 d-flex align-items-center">
          <CIcon icon="cil-settings" class="me-2 text-primary" size="xl" />
          <h5 class="mb-0 fw-bold">Configuraciones del Sistema</h5>
        </CCardHeader>

        <CCardBody class="p-4">
          <CForm @submit.prevent="saveConfig">
            <CRow>
              <CCol md="8">
                <div class="mb-4">
                  <h6 class="text-muted text-uppercase small fw-bold mb-3 border-bottom pb-2">Identidad del Sistema</h6>
                  <CRow class="g-3">
                    <CCol md="6">
                      <CFormLabel class="small fw-bold">Nombre del Sistema</CFormLabel>
                      <CFormInput 
                        v-model="form.system_name" 
                        placeholder="Ej: POS Corporativo" 
                        required 
                      />
                    </CCol>
                    <CCol md="6">
                      <CFormLabel class="small fw-bold">Nombre del Negocio</CFormLabel>
                      <CFormInput 
                        v-model="form.business_name" 
                        placeholder="Ej: Inversiones Valdez S.R.L" 
                      />
                    </CCol>
                  </CRow>
                </div>

                <div class="mb-4">
                  <h6 class="text-muted text-uppercase small fw-bold mb-3 border-bottom pb-2">Finanzas y Contacto</h6>
                  <CRow class="g-3">
                    <CCol md="6">
                      <CFormLabel class="small fw-bold">Moneda</CFormLabel>
                      <CFormSelect v-model="form.currency">
                        <option value="DOP">DOP - Peso Dominicano</option>
                        <option value="USD">USD - Dólar Estadounidense</option>
                        <option value="EUR">EUR - Euro</option>
                      </CFormSelect>
                    </CCol>
                    <CCol md="6">
                      <CFormLabel class="small fw-bold">Impuesto (%)</CFormLabel>
                      <CFormInput 
                        type="number" 
                        v-model="form.tax" 
                        step="0.01"
                      />
                    </CCol>
                    <CCol md="6">
                      <CFormLabel class="small fw-bold">Teléfono</CFormLabel>
                      <CFormInput v-model="form.phone" placeholder="809-000-0000" />
                    </CCol>
                    <CCol md="6">
                      <CFormLabel class="small fw-bold">Correo Electrónico</CFormLabel>
                      <CFormInput type="email" v-model="form.email" placeholder="admin@empresa.com" />
                    </CCol>
                    <CCol :xs="12">
                      <CFormLabel class="small fw-bold">Dirección Física</CFormLabel>
                      <CFormTextarea v-model="form.address" rows="2" placeholder="Calle, Número, Ciudad..."></CFormTextarea>
                    </CCol>
                  </CRow>
                </div>
              </CCol>
              <CCol md="4" class="border-start">
                <div class="text-center mb-4">
                  <h6 class="text-muted text-uppercase small fw-bold mb-3 border-bottom pb-2 text-start">Branding</h6>
                  <div class="logo-preview-container mb-3 d-flex align-items-center justify-content-center border rounded">
                    <img v-if="previewImage || form.logo" :src="previewImage || form.logo" alt="Logo preview" class="img-fluid p-2" />
                    <div v-else class="text-muted p-4 small">
                      <CIcon icon="cil-image-broken" size="xl" class="d-block mx-auto mb-2" />
                      Sin Logo
                    </div>
                  </div>
                  <CFormLabel for="logoUpload" class="btn btn-outline-primary btn-sm w-100">
                    <CIcon icon="cil-cloud-upload" class="me-2" />Cambiar Logo
                  </CFormLabel>
                  <input 
                    type="file" 
                    id="logoUpload" 
                    class="d-none" 
                    accept="image/*" 
                    @change="onFileChange" 
                  />
                  <small class="text-muted d-block mt-2">Recomendado: PNG 512x512px</small>
                </div>
              </CCol>
            </CRow>

            <div class="border-top pt-3 text-end">
              <CButton type="submit" color="primary" class="px-5 shadow-sm fw-bold">
                <CIcon icon="cil-save" class="me-2" />Guardar Cambios
              </CButton>
            </div>
          </CForm>
        </CCardBody>
      </CCard>
    </CCol>
  </CRow>
</template>

<script setup>
import { ref, onMounted } from "vue"
import { getSettings, createSettings, updateSettings } from "@/services/settingsService"

const form = ref({
  id: null,
  system_name: "",
  business_name: "",
  currency: "DOP",
  tax: 0,
  phone: "",
  email: "",
  address: "",
  logo: null
})

const previewImage = ref(null)
let selectedFile = null
const exists = ref(false)

const loadConfig = async () => {
  try {
    const res = await getSettings()
    if (res.data) {
      form.value = { ...form.value, ...res.data }
      exists.value = true
    }
  } catch (error) {
    console.error("Error cargando configuración:", error)
  }
}

const onFileChange = (event) => {
  const file = event.target.files[0]
  if (file) {
    selectedFile = file
    previewImage.value = URL.createObjectURL(file) // Genera vista previa instantánea
  }
}

async function saveConfig() {
  try {
    const data = new FormData()
    Object.keys(form.value).forEach(key => {
      if (key !== 'logo') data.append(key, form.value[key] || "")
    })
    
    if (selectedFile) data.append("logo", selectedFile)

    if (exists.value) {
      await updateSettings(data)
    } else {
      await createSettings(data)
      exists.value = true
    }
    alert("Configuración actualizada correctamente")
  } catch (error) {
    alert("Error al guardar")
  }
}

onMounted(loadConfig)
</script>

<style scoped>
.logo-preview-container {
  height: 180px;
  background-color: #f8f9fa;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
}

.logo-preview-container img {
  max-height: 100%;
  object-fit: contain;
}

.border-start {
  border-left: 1px solid #ebedef !important;
}

@media (max-width: 768px) {
  .border-start {
    border-left: none !important;
    border-top: 1px solid #ebedef !important;
    margin-top: 2rem;
    padding-top: 1rem;
  }
}
</style>