'use client'

import React, { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuthStore } from '@/store'
import { getApiClient, api, initializeApi } from '@/lib/api'

export default function DashboardPage() {
  const { user } = useAuthStore()
  const router = useRouter()

  useEffect(() => {
    if (!user) {
      router.push('/auth/login')
    }
  }, [user, router])

  if (!user) {
    return <div>Loading...</div>
  }

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <div className="glass p-8 rounded-xl">
        <h1 className="text-3xl font-bold text-dark mb-2">Welcome back, {user.name}!</h1>
        <p className="text-gray-600">
          Manage your FloatyGuide installations and analytics from here.
        </p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass p-6 rounded-lg">
          <div className="text-gray-600 text-sm font-medium">Projects</div>
          <div className="text-3xl font-bold text-dark mt-2">0</div>
          <p className="text-gray-500 text-xs mt-2">Active websites</p>
        </div>
        <div className="glass p-6 rounded-lg">
          <div className="text-gray-600 text-sm font-medium">Total Impressions</div>
          <div className="text-3xl font-bold text-dark mt-2">0</div>
          <p className="text-gray-500 text-xs mt-2">Last 30 days</p>
        </div>
        <div className="glass p-6 rounded-lg">
          <div className="text-gray-600 text-sm font-medium">Avg Completion</div>
          <div className="text-3xl font-bold text-dark mt-2">-</div>
          <p className="text-gray-500 text-xs mt-2">Guide completion rate</p>
        </div>
      </div>

      {/* Getting Started */}
      <div className="glass p-8 rounded-xl">
        <h2 className="text-xl font-bold text-dark mb-4">Getting Started</h2>
        <div className="space-y-3 text-gray-700">
          <p>1. Create a new project for your website</p>
          <p>2. Configure guides with steps and instructions</p>
          <p>3. Generate an API key for your domain</p>
          <p>4. Embed the widget script on your site</p>
          <p>5. Monitor impressions and user interactions</p>
        </div>
      </div>
    </div>
  )
}
