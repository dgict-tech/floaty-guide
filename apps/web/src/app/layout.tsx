'use client'

import React, { ReactNode } from 'react'
import Link from 'next/link'
import { useRouter, usePathname } from 'next/navigation'
import { useAuthStore } from '@/store'

interface RootLayoutProps {
  children: ReactNode
}

export function RootLayout({ children }: RootLayoutProps) {
  const { user, logout } = useAuthStore()
  const router = useRouter()
  const pathname = usePathname()
  const isAuthPage = pathname.startsWith('/auth')

  const handleLogout = () => {
    logout()
    router.push('/auth/login')
  }

  if (isAuthPage) {
    return (
      <html lang="en">
        <head>
          <title>FloatyGuide</title>
          <meta name="description" content="Embeddable animated assistant" />
        </head>
        <body>{children}</body>
      </html>
    )
  }

  return (
    <html lang="en">
      <head>
        <title>FloatyGuide Dashboard</title>
        <meta name="description" content="FloatyGuide Dashboard" />
      </head>
      <body>
        <div className="flex h-screen bg-light">
          {/* Sidebar */}
          <aside className="w-64 bg-dark text-white shadow-lg">
            <div className="p-6">
              <h1 className="text-2xl font-bold">FloatyGuide</h1>
              <p className="text-sm text-gray-400 mt-1">Dashboard</p>
            </div>

            <nav className="mt-8 space-y-4 px-4">
              <Link
                href="/dashboard"
                className={`block px-4 py-2 rounded-lg transition-colors ${
                  pathname === '/dashboard'
                    ? 'bg-primary text-white'
                    : 'hover:bg-gray-700'
                }`}
              >
                Dashboard
              </Link>
              <Link
                href="/projects"
                className={`block px-4 py-2 rounded-lg transition-colors ${
                  pathname.startsWith('/projects')
                    ? 'bg-primary text-white'
                    : 'hover:bg-gray-700'
                }`}
              >
                Projects
              </Link>
              <Link
                href="/guides"
                className={`block px-4 py-2 rounded-lg transition-colors ${
                  pathname.startsWith('/guides')
                    ? 'bg-primary text-white'
                    : 'hover:bg-gray-700'
                }`}
              >
                Guides
              </Link>
              <Link
                href="/analytics"
                className={`block px-4 py-2 rounded-lg transition-colors ${
                  pathname.startsWith('/analytics')
                    ? 'bg-primary text-white'
                    : 'hover:bg-gray-700'
                }`}
              >
                Analytics
              </Link>
            </nav>
          </aside>

          {/* Main Content */}
          <div className="flex-1 flex flex-col">
            {/* Header */}
            <header className="bg-white border-b border-gray-200 shadow-sm">
              <div className="px-8 py-4 flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-semibold text-dark">
                    {pathname === '/dashboard' && 'Dashboard'}
                    {pathname === '/projects' && 'Projects'}
                    {pathname === '/guides' && 'Guides'}
                    {pathname === '/analytics' && 'Analytics'}
                  </h2>
                </div>
                <div className="flex items-center space-x-4">
                  <span className="text-sm text-gray-600">{user?.name || user?.email}</span>
                  <button
                    onClick={handleLogout}
                    className="px-4 py-2 bg-danger text-white rounded-lg hover:bg-red-600 transition-colors"
                  >
                    Logout
                  </button>
                </div>
              </div>
            </header>

            {/* Page Content */}
            <main className="flex-1 overflow-auto">
              <div className="container py-8">{children}</div>
            </main>
          </div>
        </div>
      </body>
    </html>
  )
}
