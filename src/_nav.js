export default [
  {
    component: 'CNavItem',
    name: 'Dashboard',
    to: '/dashboard',
    icon: 'cilSpeedometer',
  },

  {
    component: 'CNavTitle',
    name: 'Ventas',
  },
  {
    component: 'CNavItem',
    name: 'Facturación',
    to: '/pos',
    icon: 'cilBasket',
  },
  {
    component: 'CNavItem',
    name: 'Historial de Ventas',
    to: '/ventas',
    icon: 'cilNotes',
  },
  {
    component:'CNavItem',
    name:'Cotizaciones',
    to:'/Cotizaciones'
  },
  {
    component: 'CNavTitle',
    name: 'Inventario',
  },

  {
    component: 'CNavGroup',
    name: 'Inventario',
    icon: 'cilLayers',
    items: [
      {
        component: 'CNavItem',
        name: 'Productos',
        to: '/productos',
      },
      {
        component: 'CNavItem',
        name: 'Categorías',
        to: '/categorias',
      },
      {
        component: 'CNavItem',
        name: 'Proveedores',
        to: '/proveedores',
      },
      {
        component: 'CNavItem',
        name: 'Entradas de Productos',
        to: '/productos/entradas',
      },
      {
        component: 'CNavItem',
        name: 'Movimientos de Inventario',
        to: '/inventario/movimientos',
      }
    ]
  },

  {
    component: 'CNavGroup',
    name: 'Clientes',
    icon: 'cilPeople',
    items: [
      {
        component: 'CNavItem',
        name: 'Clientes',
        to: '/clientes',
      },
      {
        component: 'CNavItem',
        name: 'Cuentas por Cobrar',
        to: '/cuentas-cobrar',
      }
    ]
  },

  {
    component: 'CNavGroup',
    name: 'Finanzas',
    icon: 'cilWallet',
    items: [
      {
        component: 'CNavItem',
        name: 'Cuentas por Pagar',
        to: '/cuentas-pagar',
      },
      {
        component: 'CNavItem',
        name: 'Pagos Recibidos',
        to: '/pagos-recibidos',
      },
      {
        component: 'CNavItem',
        name: 'Pagos a Proveedores',
        to: '/pagos-proveedores',
      }
    ]
  },

  {
    component: 'CNavGroup',
    name: 'Reportes',
    icon: 'cilChartPie',
    items: [
      {
        component: 'CNavItem',
        name: 'Ventas',
        to: '/reportes/ventas',
      },
      {
        component: 'CNavItem',
        name: 'Inventario',
        to: '/reportes/inventario',
      },
      {
        component: 'CNavItem',
        name: 'Compras',
        to: '/inventario/compras',
      },
      {
        component: 'CNavItem',
        name: 'Cuentas por Cobrar',
        to: '/reportes/cxc',
      },
      {
        component: 'CNavItem',
        name: 'Cuentas por Pagar',
        to: '/reportes/cxp',
      }
    ]
  },

  {
    component: 'CNavGroup',
    name: 'Administración',
    icon: 'cilSettings',
    items: [
      {
        component: 'CNavItem',
        name: 'Usuarios',
        to: '/usuarios',
      },
      {
        component: 'CNavItem',
        name: 'Roles / Permisos',
        to: '/roles',
      },
      {
        component: 'CNavItem',
        name: 'Configuraciones',
        to: '/configuraciones',
      }
    ]
  },
]