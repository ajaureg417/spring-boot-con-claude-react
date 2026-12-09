import { createBrowserRouter, RouterProvider } from 'react-router'
import { Layout } from './components/layout/Layout.tsx'
import { HomePage } from './pages/HomePage.tsx'
import { NotFoundPage } from './pages/NotFoundPage.tsx'

// El router se crea una sola vez, a nivel de módulo (nunca dentro de un componente).
const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: <HomePage /> },
      // Agrega aquí las rutas nuevas, p. ej.:
      // { path: 'products', element: <ProductsPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])

export default function App() {
  return <RouterProvider router={router} />
}
