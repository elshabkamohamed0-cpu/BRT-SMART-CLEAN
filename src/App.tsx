import { useState } from 'react'
import Portal from './Portal'
import AdminApp from './AdminApp'

export default function App() {
  const [showAdmin, setShowAdmin] = useState(false)

  if (showAdmin) {
    return <AdminApp />
  }

  return <Portal onAdminClick={() => setShowAdmin(true)} />
}
