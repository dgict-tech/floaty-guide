'use client'

import React, { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useAuthStore, useProjectsStore } from '@/store'
import { api } from '@/lib/api'
import toast from 'react-hot-toast'

export default function ProjectsPage() {
  const { user } = useAuthStore()
  const { projects, setProjects } = useProjectsStore()
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(true)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [formData, setFormData] = useState({ name: '', domains: '' })

  useEffect(() => {
    if (!user) {
      router.push('/auth/login')
      return
    }

    fetchProjects()
  }, [user, router])

  const fetchProjects = async () => {
    try {
      setIsLoading(true)
      const response = await api.projects.list()
      setProjects(response.data)
    } catch (error: any) {
      toast.error('Failed to load projects')
    } finally {
      setIsLoading(false)
    }
  }

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const domains = formData.domains.split(',').map((d) => d.trim())
      const response = await api.projects.create({
        name: formData.name,
        domains,
      })
      setProjects([...projects, response.data])
      setFormData({ name: '', domains: '' })
      setShowCreateModal(false)
      toast.success('Project created successfully!')
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to create project')
    }
  }

  if (isLoading) {
    return <div>Loading projects...</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-dark">Projects</h1>
        <button
          onClick={() => setShowCreateModal(true)}
          className="px-6 py-2 bg-primary text-white rounded-lg hover:bg-blue-600 transition-colors"
        >
          New Project
        </button>
      </div>

      {projects.length === 0 ? (
        <div className="glass p-12 rounded-xl text-center">
          <p className="text-gray-600 mb-4">No projects yet</p>
          <button
            onClick={() => setShowCreateModal(true)}
            className="px-6 py-2 bg-primary text-white rounded-lg hover:bg-blue-600 transition-colors"
          >
            Create Your First Project
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((project) => (
            <Link key={project.id} href={`/projects/${project.id}`}>
              <div className="glass p-6 rounded-lg cursor-pointer hover:shadow-lg transition-shadow">
                <h3 className="text-lg font-bold text-dark mb-2">{project.name}</h3>
                <p className="text-sm text-gray-600 mb-4">
                  {project.domains.join(', ')}
                </p>
                <div className="flex items-center space-x-2 text-xs text-gray-500">
                  <span>Created {new Date(project.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}

      {/* Create Project Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-8 max-w-md w-full">
            <h2 className="text-2xl font-bold text-dark mb-6">Create New Project</h2>
            <form onSubmit={handleCreateProject} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Project Name
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-primary"
                  placeholder="e.g., My Website"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Domains (comma-separated)
                </label>
                <input
                  type="text"
                  required
                  value={formData.domains}
                  onChange={(e) =>
                    setFormData({ ...formData, domains: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-primary"
                  placeholder="e.g., example.com, www.example.com"
                />
              </div>
              <div className="flex gap-3 pt-4">
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-primary text-white rounded-lg hover:bg-blue-600 transition-colors"
                >
                  Create
                </button>
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
