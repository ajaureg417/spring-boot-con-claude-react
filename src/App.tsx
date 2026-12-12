import { createBrowserRouter, RouterProvider } from 'react-router'
import { RequireAuth } from './components/auth/RequireAuth.tsx'
import { RequirePermission } from './components/auth/RequirePermission.tsx'
import { Layout } from './components/layout/Layout.tsx'
import { PageLoading } from './components/ui/PageLoading.tsx'
import { HomePage } from './pages/HomePage.tsx'
import { LoginPage } from './pages/LoginPage.tsx'
import { NotFoundPage } from './pages/NotFoundPage.tsx'
import { RouteErrorPage } from './pages/RouteErrorPage.tsx'

// El router se crea una sola vez, a nivel de módulo (nunca dentro de un componente).
// Con `lazy`, el código de cada página se descarga al entrar en ella.
const router = createBrowserRouter([
  { path: '/login', element: <LoginPage /> },
  {
    // Todo lo demás exige una sesión.
    element: <RequireAuth />,
    // Se ve mientras se descarga la primera página, si se abre con su dirección.
    hydrateFallbackElement: <PageLoading />,
    children: [
      {
        path: '/',
        element: <Layout />,
        children: [
          {
            // Dentro del Layout: si una página falla, el menú sigue disponible.
            errorElement: <RouteErrorPage />,
            children: [
              { index: true, element: <HomePage /> },
              {
                element: <RequirePermission permission="CUSTOMERS_READ" />,
                children: [
                  {
                    path: 'customers',
                    lazy: async () => ({ Component: (await import('./pages/CustomersPage.tsx')).CustomersPage }),
                  },
                  {
                    path: 'customers/:id',
                    lazy: async () => ({
                      Component: (await import('./pages/CustomerDetailPage.tsx')).CustomerDetailPage,
                    }),
                  },
                ],
              },
              {
                element: <RequirePermission permission="CUSTOMERS_WRITE" />,
                children: [
                  {
                    path: 'customers/new',
                    lazy: async () => ({
                      Component: (await import('./pages/CustomerCreatePage.tsx')).CustomerCreatePage,
                    }),
                  },
                  {
                    path: 'customers/:id/edit',
                    lazy: async () => ({ Component: (await import('./pages/CustomerEditPage.tsx')).CustomerEditPage }),
                  },
                ],
              },
              {
                element: <RequirePermission permission="ACCESS_MANAGE" />,
                children: [
                  {
                    path: 'users',
                    lazy: async () => ({ Component: (await import('./pages/UsersPage.tsx')).UsersPage }),
                  },
                  {
                    path: 'users/new',
                    lazy: async () => ({ Component: (await import('./pages/UserCreatePage.tsx')).UserCreatePage }),
                  },
                  {
                    path: 'users/:id',
                    lazy: async () => ({ Component: (await import('./pages/UserDetailPage.tsx')).UserDetailPage }),
                  },
                  {
                    path: 'users/:id/edit',
                    lazy: async () => ({ Component: (await import('./pages/UserEditPage.tsx')).UserEditPage }),
                  },
                  { path: 'users/*', element: <NotFoundPage /> },
                  {
                    path: 'roles',
                    lazy: async () => ({ Component: (await import('./pages/RolesPage.tsx')).RolesPage }),
                  },
                  {
                    path: 'roles/new',
                    lazy: async () => ({ Component: (await import('./pages/RoleCreatePage.tsx')).RoleCreatePage }),
                  },
                  {
                    path: 'roles/:id/edit',
                    lazy: async () => ({ Component: (await import('./pages/RoleEditPage.tsx')).RoleEditPage }),
                  },
                  { path: 'roles/*', element: <NotFoundPage /> },
                ],
              },
              { path: '*', element: <NotFoundPage /> },
            ],
          },
        ],
      },
    ],
  },
])

export default function App() {
  return <RouterProvider router={router} />
}
