import { NavLink } from 'react-router-dom'

export default function DashboardSubnav() {
  return (
    <div className="subnav">
      <NavLink end to="/kelola/produk" className={({ isActive }) => (isActive ? 'on' : '')}>
        Produk
      </NavLink>
      <NavLink to="/kelola/akun" className={({ isActive }) => (isActive ? 'on' : '')}>
        Akun
      </NavLink>
    </div>
  )
}
