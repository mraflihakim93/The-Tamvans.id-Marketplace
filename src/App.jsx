import { Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import ProtectedRoute, { GuestOnly } from './auth/ProtectedRoute'
import Home from './pages/Home'
import Products from './pages/Products'
import ProductDetail from './pages/ProductDetail'
import Login from './pages/Login'
import Register from './pages/Register'
import ManageProducts from './pages/ManageProducts'
import ProductForm from './pages/ProductForm'
import ManageUsers from './pages/ManageUsers'
import UserForm from './pages/UserForm'
import NotFound from './pages/NotFound'

// Halaman kelola toko hanya untuk Penjual, dan pengecekannya terjadi saat
// render — membuka URL langsung pun tetap kejaring.
export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="produk" element={<Products />} />
        <Route path="produk/:id" element={<ProductDetail />} />

        <Route
          path="login"
          element={
            <GuestOnly>
              <Login />
            </GuestOnly>
          }
        />
        <Route
          path="register"
          element={
            <GuestOnly>
              <Register />
            </GuestOnly>
          }
        />

        <Route element={<ProtectedRoute roles={['seller']} />}>
          <Route path="kelola" element={<ManageProducts />} />
          <Route path="kelola/produk" element={<ManageProducts />} />
          <Route path="kelola/produk/baru" element={<ProductForm />} />
          <Route path="kelola/produk/:id/ubah" element={<ProductForm />} />
          <Route path="kelola/akun" element={<ManageUsers />} />
          <Route path="kelola/akun/baru" element={<UserForm />} />
          <Route path="kelola/akun/:id/ubah" element={<UserForm />} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
