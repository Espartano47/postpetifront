import { h, resolveComponent } from 'vue'
import { createRouter, createWebHashHistory } from 'vue-router'

import DefaultLayout from '@/layouts/DefaultLayout'

const routes = [
  {
    path: '/',
    name: 'Home',
    component: DefaultLayout,
    redirect: '/dashboard',
    children: [
      {
        path: '/dashboard',
        name: 'Dashboard',
        component: () =>
          import(
            /* webpackChunkName: "dashboard" */ '@/views/dashboard/Dashboard.vue'
          ),
      },
      {
        path: '/pos',
        name: 'POS',
        component: () => import('@/views/pos/PosView.vue')
      },{
  path: '/clientes',
  name: 'Clientes',
  component: () => import('@/views/clientes/ClientesView.vue')
},
{
  path: '/productos',
  name: 'Productos',
  component: () => import('@/views/productos/ProductosView.vue')
},
{
  path: "/usuarios",
  name: "Usuarios",
  component: () => import("@/views/usuarios/UsuariosView.vue")
},
{
  path: "/roles",
  name: "Roles",
  component: () => import("@/views/roles/RolesView.vue")
},
{
  path: "/configuraciones",
  name: "Configuraciones",
  component: () => import("@/views/configuraciones/Configuraciones.vue")
},
{
  path: "/proveedores",
  name: "Proveedores",
  component: () => import("@/views/Suppliers/SuppliersView.vue")
},
{
  path: "/categorias",
  name: "Categorías",
  component: () => import("@/views/productos/CategoriesView.vue")
},
{
  path: "/ventas",
  name: "ventas",
  component: () => import("@/views/pos/SalesHistoryView.vue")
},
{
  path: "/productos/entradas",
  name: "Entradas de Productos",
  component: () => import("@/views/productos/EntradasProductosView.vue")
},
{
  path:"/inventario/compras",
  name: "Compras",
  component: () => import("@/views/productos/ComprasView.vue")
},
{
    path:"/cotizaciones",
  name: "Cotizaciones",
  component: () => import("@/views/pos/CotizacionesView.vue")
}
  ]},
  {
    path: '/pages',
    redirect: '/pages/404',
    name: 'Pages',
    component: {
      render() {
        return h(resolveComponent('router-view'))
      },
    },
    children: [
      {
        path: '404',
        name: 'Page404',
        component: () => import('@/views/pages/Page404'),
      },
      {
        path: 'login',
        name: 'Login',
        component: () => import('@/views/pages/Login'),
      },
    ],
  },
]

const router = createRouter({
  history: createWebHashHistory(import.meta.env.BASE_URL),
  routes,
  scrollBehavior() {
    return { top: 0 }
  },
})

router.beforeEach((to, from, next) => {

  const token = localStorage.getItem("token")

  const publicPages = [
    '/pages/login',
    '/pages/register',
    '/pages/404',
    '/pages/500'
  ]

  const authRequired = !publicPages.includes(to.path)

  if (authRequired && !token) {
    return next('/pages/login')
  }

  if (to.path === '/pages/login' && token) {
    return next('/dashboard')
  }

  next()

})

export default router