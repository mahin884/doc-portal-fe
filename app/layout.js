
export const metadata = { title: 'App' }

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      {children}
    </html>
  )
}
