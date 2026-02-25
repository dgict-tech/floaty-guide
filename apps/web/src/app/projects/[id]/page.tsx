'use client'

import React, { useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { useAuthStore, useProjectsStore, useGuidesStore } from '@/store'
import { api } from '@/lib/api'
import toast from 'react-hot-toast'

export default function ProjectDetailsPage() {
  const params = useParams()
  const projectId = params.id as string
  const { user } = useAuthStore()
  const { projects } = useProjectsStore()
  const { guides, setGuides } = useGuidesStore()
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(true)
  const [showEmbedCode, setShowEmbedCode] = useState(false)
  const [apiKeys, setApiKeys] = useState<any[]>([])
  const [newKeyName, setNewKeyName] = useState('')

  const project = projects.find((p) => p.id === projectId)

  useEffect(() => {
    if (!user) {
      router.push('/auth/login')
      return
    }

    fetchProjectData()
  }, [user, projectId, router])

  const fetchProjectData = async () => {
    try {
      setIsLoading(true)
      const [guidesRes, keysRes] = await Promise.all([
        api.guides.listByProject(projectId),
        api.sdk.listApiKeys(projectId),
      ])
      setGuides(guidesRes.data)
      setApiKeys(keysRes.data)
    } catch (error) {
      toast.error('Failed to load project data')
    } finally {
      setIsLoading(false)
    }
  }

  const handleGenerateApiKey = async () => {
    if (!newKeyName.trim()) {
      toast.error('Please enter a key name')
      return
    }

    try {
      const response = await api.sdk.generateApiKey(projectId, newKeyName)
      setApiKeys([...apiKeys, response.data])
      setNewKeyName('')
      toast.success('API key generated! Copy it now, it won\'t be shown again.')
      // Show the key in a toast or modal
      toast((t) => (
        <div className="max-w-md">
          <p className="font-bold mb-2">Your API Key:</p>
          <code className="bg-gray-100 p-2 rounded block mb-2 text-xs">
            {response.data.key}
          </code>
          <button
            onClick={() => {
              navigator.clipboard.writeText(response.data.key)
              toast.success('Copied!')
            }}
            className="text-primary font-bold"
          >
            Copy to Clipboard
          </button>
        </div>
      ))
    } catch (error: any) {
      toast.error('Failed to generate API key')
    }
  }

  const handleRevokeKey = async (keyId: string) => {
    try {
      await api.sdk.revokeApiKey(projectId, keyId)
      setApiKeys(apiKeys.filter((k) => k._id !== keyId))
      toast.success('API key revoked')
    } catch (error) {
      toast.error('Failed to revoke API key')
    }
  }

  if (isLoading) {
    return <div>Loading project...</div>
  }

  if (!project) {
    return <div>Project not found</div>
  }

  const embedCode = `<script src="https://cdn.floatyguide.com/widget.js"></script>
<script>
  FloatyGuide.init({
    projectId: "${projectId}",
    apiKey: "YOUR_API_KEY_HERE"
  });
</script>`

  return (
    <div className="space-y-8">
      {/* Project Header */}
      <div className="glass p-8 rounded-xl">
        <h1 className="text-3xl font-bold text-dark mb-2">{project.name}</h1>
        <p className="text-gray-600">Domains: {project.domains.join(', ')}</p>
      </div>

      {/* Embed Code Section */}
      <div className="glass p-8 rounded-xl">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-dark">Embed Code</h2>
          <button
            onClick={() => setShowEmbedCode(!showEmbedCode)}
            className="text-primary font-medium"
          >
            {showEmbedCode ? 'Hide' : 'Show'}
          </button>
        </div>
        {showEmbedCode && (
          <div className="bg-gray-900 text-white p-4 rounded-lg overflow-auto">
            <pre className="text-sm font-mono">{embedCode}</pre>
            <button
              onClick={() => {
                navigator.clipboard.writeText(embedCode)
                toast.success('Code copied!')
              }}
              className="mt-3 px-4 py-2 bg-primary text-white rounded hover:bg-blue-600 transition"
            >
              Copy to Clipboard
            </button>
          </div>
        )}
      </div>

      {/* API Keys */}
      <div className="glass p-8 rounded-xl">
        <h2 className="text-xl font-bold text-dark mb-4">API Keys</h2>
        <div className="space-y-4">
          <div className="flex gap-3">
            <input
              type="text"
              value={newKeyName}
              onChange={(e) => setNewKeyName(e.target.value)}
              placeholder="Key name (e.g., Production)"
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-primary"
            />
            <button
              onClick={handleGenerateApiKey}
              className="px-6 py-2 bg-primary text-white rounded-lg hover:bg-blue-600 transition-colors"
            >
              Generate Key
            </button>
          </div>

          {apiKeys.length > 0 && (
            <div className="mt-4 space-y-2">
              {apiKeys.map((key) => (
                <div
                  key={key._id}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                >
                  <div>
                    <p className="font-medium text-dark">{key.name}</p>
                    <p className="text-xs text-gray-500">
                      Created {new Date(key.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <button
                    onClick={() => handleRevokeKey(key._id)}
                    className="px-3 py-1 text-xs bg-danger text-white rounded hover:bg-red-600 transition"
                  >
                    Revoke
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Guides */}
      <div className="glass p-8 rounded-xl">
        <h2 className="text-xl font-bold text-dark mb-4">Guides</h2>
        {guides.length === 0 ? (
          <p className="text-gray-600">No guides yet. Create one to get started!</p>
        ) : (
          <div className="space-y-2">
            {guides.map((guide) => (
              <div
                key={guide.id}
                className="p-3 bg-gray-50 rounded-lg hover:bg-gray-100 cursor-pointer transition"
              >
                <p className="font-medium text-dark">{guide.name}</p>
                <p className="text-xs text-gray-500">{guide.steps.length} steps</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
