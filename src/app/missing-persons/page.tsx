'use client'

import { useState, useEffect } from 'react'
import { 
  UserGroupIcon, 
  PlusIcon, 
  MagnifyingGlassIcon,
  PencilIcon,
  TrashIcon,
  CheckCircleIcon,
  XCircleIcon,
  ClockIcon
} from '@heroicons/react/24/outline'
import { MissingPerson, missingPersonsDB } from '@/lib/db'

export default function MissingPersonsPage() {
  const [persons, setPersons] = useState<MissingPerson[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingPerson, setEditingPerson] = useState<MissingPerson | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [filterStatus, setFilterStatus] = useState<'all' | 'missing' | 'found' | 'safe'>('all')

  useEffect(() => {
    loadPersons()
  }, [])

  const loadPersons = async () => {
    try {
      setLoading(true)
      const data = await missingPersonsDB.getAll()
      setPersons(data)
    } catch (error) {
      console.error('Error loading missing persons:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = async (query: string) => {
    setSearchQuery(query)
    if (query.trim() === '') {
      loadPersons()
      return
    }

    try {
      const results = await missingPersonsDB.searchByName(query)
      setPersons(results)
    } catch (error) {
      console.error('Error searching persons:', error)
    }
  }

  const filteredPersons = persons.filter(person => {
    if (filterStatus === 'all') return true
    return person.status === filterStatus
  })

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'missing':
        return 'bg-red-100 text-red-800 border-red-200'
      case 'found':
        return 'bg-green-100 text-green-800 border-green-200'
      case 'safe':
        return 'bg-blue-100 text-blue-800 border-blue-200'
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'missing':
        return XCircleIcon
      case 'found':
        return CheckCircleIcon
      case 'safe':
        return CheckCircleIcon
      default:
        return ClockIcon
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-sky-600"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center bg-white p-6 rounded-lg shadow-sm">
        <h1 className="text-3xl font-bold text-sky-600">Missing Persons</h1>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center space-x-2 px-4 py-2 bg-sky-600 text-white rounded-md hover:bg-sky-700 transition-colors duration-200"
        >
          <PlusIcon className="h-5 w-5" />
          <span>Add Person</span>
        </button>
      </div>

      {/* Search and Filter */}
      <div className="bg-white rounded-lg shadow p-4">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search by name, location, or description..."
                value={searchQuery}
                onChange={(e) => handleSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-sky-500 focus:border-sky-500"
              />
            </div>
          </div>
          <div className="flex space-x-2">
            {[
              { value: 'all', label: 'All' },
              { value: 'missing', label: 'Missing' },
              { value: 'found', label: 'Found' },
              { value: 'safe', label: 'Safe' }
            ].map((option) => (
              <button
                key={option.value}
                onClick={() => setFilterStatus(option.value as 'all' | 'missing' | 'found' | 'safe')}
                className={`px-3 py-2 rounded-md text-sm font-medium transition-colors duration-200 ${
                  filterStatus === option.value
                    ? 'bg-sky-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { status: 'all', label: 'Total', count: persons.length },
          { status: 'missing', label: 'Missing', count: persons.filter(p => p.status === 'missing').length },
          { status: 'found', label: 'Found', count: persons.filter(p => p.status === 'found').length },
          { status: 'safe', label: 'Safe', count: persons.filter(p => p.status === 'safe').length }
        ].map((stat) => (
          <div key={stat.status} className="bg-white rounded-lg shadow p-4 text-center">
            <div className="text-2xl font-bold text-gray-900">{stat.count}</div>
            <div className="text-sm text-gray-500">{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Persons List */}
      <div className="space-y-4">
        {filteredPersons.length === 0 ? (
          <div className="text-center py-12">
            <UserGroupIcon className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">No persons found</h3>
            <p className="mt-1 text-sm text-gray-500">
              {searchQuery ? 'Try adjusting your search criteria.' : 'Get started by adding a missing person.'}
            </p>
          </div>
        ) : (
          filteredPersons.map((person) => {
            const StatusIcon = getStatusIcon(person.status)
            return (
              <div key={person.id} className="bg-white rounded-lg shadow border-l-4 border-gray-200">
                <div className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3">
                        <h3 className="text-lg font-semibold text-gray-900">
                          {person.name}
                        </h3>
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getStatusColor(person.status)}`}>
                          <StatusIcon className="h-3 w-3 mr-1" />
                          {person.status.toUpperCase()}
                        </span>
                      </div>
                      
                      <div className="mt-2 grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-600">
                        <div>
                          <p><strong>Age:</strong> {person.age} years old</p>
                          <p><strong>Gender:</strong> {person.gender}</p>
                          <p><strong>Last Seen:</strong> {new Date(person.lastSeen).toLocaleDateString()}</p>
                        </div>
                        <div>
                          <p><strong>Last Location:</strong> {person.lastSeenLocation}</p>
                          <p><strong>Contact:</strong> {person.contactName} ({person.contactPhone})</p>
                          <p><strong>Added:</strong> {new Date(person.createdAt).toLocaleDateString()}</p>
                        </div>
                      </div>
                      
                      {person.description && (
                        <div className="mt-3">
                          <p className="text-sm text-gray-600">
                            <strong>Description:</strong> {person.description}
                          </p>
                        </div>
                      )}
                    </div>
                    
                    <div className="ml-4 flex space-x-2">
                      <button
                        onClick={() => setEditingPerson(person)}
                        className="p-2 text-gray-400 hover:text-gray-600 transition-colors duration-200"
                      >
                        <PencilIcon className="h-5 w-5" />
                      </button>
                      <button
                        onClick={() => {
                          if (confirm('Are you sure you want to delete this person?')) {
                            missingPersonsDB.delete(person.id!).then(() => loadPersons())
                          }
                        }}
                        className="p-2 text-gray-400 hover:text-red-600 transition-colors duration-200"
                      >
                        <TrashIcon className="h-5 w-5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )
          })
        )}
      </div>

      {/* Add/Edit Form Modal */}
      {(showForm || editingPerson) && (
        <PersonForm
          person={editingPerson}
          onClose={() => {
            setShowForm(false)
            setEditingPerson(null)
          }}
          onSave={() => {
            loadPersons()
            setShowForm(false)
            setEditingPerson(null)
          }}
        />
      )}
    </div>
  )
}

interface PersonFormProps {
  person?: MissingPerson | null
  onClose: () => void
  onSave: () => void
}

function PersonForm({ person, onClose, onSave }: PersonFormProps) {
  const [formData, setFormData] = useState({
    name: person?.name || '',
    age: person?.age || '',
    gender: person?.gender || '',
    lastSeen: person?.lastSeen ? person.lastSeen.split('T')[0] : '',
    lastSeenLocation: person?.lastSeenLocation || '',
    description: person?.description || '',
    contactName: person?.contactName || '',
    contactPhone: person?.contactPhone || '',
    contactEmail: person?.contactEmail || '',
    status: person?.status || 'missing'
  })
  const [saving, setSaving] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)

    try {
      const personData = {
        ...formData,
        age: parseInt(formData.age.toString()),
        lastSeen: new Date(formData.lastSeen).toISOString()
      }

      if (person) {
        await missingPersonsDB.update(person.id!, personData)
      } else {
        await missingPersonsDB.add(personData)
      }

      onSave()
    } catch (error) {
      console.error('Error saving person:', error)
      alert('Error saving person. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            {person ? 'Edit Person' : 'Add Missing Person'}
          </h2>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-red-500 focus:border-red-500"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Age *
                </label>
                <input
                  type="number"
                  required
                  min="0"
                  max="120"
                  value={formData.age}
                  onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-red-500 focus:border-red-500"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Gender *
                </label>
                <select
                  required
                  value={formData.gender}
                  onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-red-500 focus:border-red-500"
                >
                  <option value="">Select Gender</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                  <option value="unknown">Unknown</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Last Seen Date *
                </label>
                <input
                  type="date"
                  required
                  value={formData.lastSeen}
                  onChange={(e) => setFormData({ ...formData, lastSeen: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-red-500 focus:border-red-500"
                />
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Last Seen Location *
              </label>
              <input
                type="text"
                required
                value={formData.lastSeenLocation}
                onChange={(e) => setFormData({ ...formData, lastSeenLocation: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-red-500 focus:border-red-500"
                placeholder="e.g., 123 Main St, Springfield, IL"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Description
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-red-500 focus:border-red-500"
                placeholder="Physical description, clothing, etc."
              />
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Contact Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.contactName}
                  onChange={(e) => setFormData({ ...formData, contactName: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-red-500 focus:border-red-500"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Contact Phone *
                </label>
                <input
                  type="tel"
                  required
                  value={formData.contactPhone}
                  onChange={(e) => setFormData({ ...formData, contactPhone: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-red-500 focus:border-red-500"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Contact Email
                </label>
                <input
                  type="email"
                  value={formData.contactEmail}
                  onChange={(e) => setFormData({ ...formData, contactEmail: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-red-500 focus:border-red-500"
                />
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Status
              </label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value as 'missing' | 'found' | 'safe' })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-red-500 focus:border-red-500"
              >
                <option value="missing">Missing</option>
                <option value="found">Found</option>
                <option value="safe">Safe</option>
              </select>
            </div>
            
            <div className="flex justify-end space-x-3 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 transition-colors duration-200"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-4 py-2 bg-sky-600 text-white rounded-md hover:bg-sky-700 disabled:opacity-50 transition-colors duration-200"
              >
                {saving ? 'Saving...' : person ? 'Update' : 'Add Person'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
