<template>
  <div class="login-wrapper min-vh-100 d-flex align-items-center justify-content-center">
    <CContainer>
      <CRow class="justify-content-center">
        <CCol :sm="8" :md="6" :lg="4">
          <CCard class="border-0 shadow-sm p-3 p-md-4 rounded-4 bg-white">
            <CCardBody>
              <CForm @submit.prevent="login">
                <div class="text-center mb-4">
                  <div class="brand-icon mb-2 mx-auto">
                    <CIcon icon="cil-shield-check" size="xl" class="text-primary" />
                  </div>
                  <h4 class="fw-bolder text-dark mb-1">Iniciar Sesión</h4>
                  <p class="text-muted small">Accede al panel administrativo</p>
                </div>

                <transition name="fade">
                  <CAlert v-if="error" color="danger" variant="solid" class="py-2 border-0 small text-center mb-4">
                    {{ error }}
                  </CAlert>
                </transition>

                <div class="mb-3">
                  <CFormLabel class="extra-small fw-bold text-muted ps-1">USUARIO</CFormLabel>
                  <CFormInput
                    v-model="username"
                    placeholder="Nombre de usuario"
                    autocomplete="username"
                    class="form-control-custom"
                    :disabled="loading"
                    required
                  />
                </div>

                <div class="mb-4">
                  <CFormLabel class="extra-small fw-bold text-muted ps-1">CONTRASEÑA</CFormLabel>
                  <CFormInput
                    v-model="password"
                    type="password"
                    placeholder="••••••••"
                    autocomplete="current-password"
                    class="form-control-custom"
                    :disabled="loading"
                    required
                  />
                </div>

                <div class="d-grid gap-2">
                  <CButton
                    color="primary"
                    type="submit"
                    size="lg"
                    class="fw-bold py-2 rounded-3 shadow-sm border-0"
                    :disabled="loading"
                  >
                    <CSpinner v-if="loading" component="span" size="sm" variant="grow" class="me-2" />
                    {{ loading ? "Verificando..." : "Entrar al Sistema" }}
                  </CButton>
                </div>

                <div class="text-center mt-4">
                  <CButton color="link" class="p-0 text-decoration-none small text-muted fw-semibold">
                    ¿Problemas para acceder?
                  </CButton>
                </div>
              </CForm>
            </CCardBody>
          </CCard>
          
          <p class="text-center text-muted mt-4 extra-small opacity-50">
            &copy; 2026 Espartano POS &bull; Dominican Republic
          </p>
        </CCol>
      </CRow>
    </CContainer>
  </div>
</template>

<script setup>
import { ref } from "vue"
import { useRouter } from "vue-router"
import api from "@/services/api"

const router = useRouter()
const username = ref("")
const password = ref("")
const loading = ref(false)
const error = ref("")

const login = async () => {
  error.value = ""
  loading.value = true

  try {
    const form = new URLSearchParams()
    form.append("username", username.value)
    form.append("password", password.value)

    const res = await api.post("/auth/login", form, {
      headers: { "Content-Type": "application/x-www-form-urlencoded" }
    })

    localStorage.setItem("token", res.data.access_token)
    router.push("/dashboard")
  } catch (err) {
    error.value = "Usuario o clave incorrectos"
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.login-wrapper {
  background-color: #f8fafc; /* Un gris casi blanco, muy limpio */
}

/* Estilo de los Inputs para que no parezcan genéricos */
.form-control-custom {
  border: 1.5px solid #e2e8f0;
  background-color: #ffffff;
  padding: 0.6rem 0.75rem;
  border-radius: 8px;
  transition: all 0.2s ease;
}

.form-control-custom:focus {
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
  outline: none;
}

.brand-icon {
  width: 50px;
  height: 50px;
  background-color: #eff6ff;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.extra-small {
  font-size: 0.7rem;
  letter-spacing: 0.5px;
}

/* Transición suave para el error */
.fade-enter-active, .fade-leave-active { transition: opacity 0.3s; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
</style>