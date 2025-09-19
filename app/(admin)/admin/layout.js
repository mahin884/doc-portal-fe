import AdminScaffold from '@/components/admin/AdminScaffold'

export const metadata = { title: 'Admin' }

export default function AdminSectionLayout({ children }) {
  return (
    <AdminScaffold>
      {children}
    </AdminScaffold>
  )
}


