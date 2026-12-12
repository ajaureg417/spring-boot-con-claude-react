import { createBrowserRouter, RouterProvider } from 'react-router'
import { RequireAuth } from './components/auth/RequireAuth.tsx'
import { RequirePermission } from './components/auth/RequirePermission.tsx'
import { Layout } from './components/layout/Layout.tsx'
import { CustomerCreatePage } from './pages/CustomerCreatePage.tsx'
import { CustomerDetailPage } from './pages/CustomerDetailPage.tsx'
import { CustomerEditPage } from './pages/CustomerEditPage.tsx'
import { CustomersPage } from './pages/CustomersPage.tsx'
import { HomePage } from './pages/HomePage.tsx'
import { LoginPage } from './pages/LoginPage.tsx'
import { NotFoundPage } from './pages/NotFoundPage.tsx'
import { RoleCreatePage } from './pages/RoleCreatePage.tsx'
import { RoleEditPage } from './pages/RoleEditPage.tsx'
import { RolesPage } from './pages/RolesPage.tsx'
import { UserCreatePage } from './pages/UserCreatePage.tsx'
import { UserDetailPage } from './pages/UserDetailPage.tsx'
import { UserEditPage } from './pages/UserEditPage.tsx'
import { UsersPage } from './pages/UsersPage.tsx'

// El router se crea una sola vez, a nivel de módulo (nunca dentro de un componente).
const router = createBrowserRouter([
  { path: '/login', element: <LoginPage /> },
  {
    // Todo lo demás exige una sesión.
    element: <RequireAuth />,
    children: [
      {
        path: '/',
        element: <Layout />,
        children: [
          { index: true, element: <HomePage /> },
          {
            element: <RequirePermission permission="CUSTOMERS_READ" />,
            children: [
              { path: 'customers', element: <CustomersPage /> },
              { path: 'customers/:id', element: <CustomerDetailPage /> },
            ],
          },
          {
            element: <RequirePermission permission="CUSTOMERS_WRITE" />,
            children: [
              { path: 'customers/new', element: <CustomerCreatePage /> },
              { path: 'customers/:id/edit', element: <CustomerEditPage /> },
            ],
          },
          {
            element: <RequirePermission permission="ACCESS_MANAGE" />,
            children: [
              { path: 'users', element: <UsersPage /> },
              { path: 'users/new', element: <UserCreatePage /> },
              { path: 'users/:id', element: <UserDetailPage /> },
              { path: 'users/:id/edit', element: <UserEditPage /> },
              { path: 'users/*', element: <NotFoundPage /> },
              { path: 'roles', element: <RolesPage /> },
              { path: 'roles/new', element: <RoleCreatePage /> },
              { path: 'roles/:id/edit', element: <RoleEditPage /> },
              { path: 'roles/*', element: <NotFoundPage /> },
            ],
          },
          { path: '*', element: <NotFoundPage /> },
        ],
      },
    ],
  },
])

export default function App() {
  return <RouterProvider router={router} />
}
