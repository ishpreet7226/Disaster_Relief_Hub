import { openDB, DBSchema, IDBPDatabase } from 'idb'

interface MissingPerson {
  id?: number
  name: string
  age: number
  gender: string
  description: string
  lastSeen: string
  lastSeenLocation: string
  contactName: string
  contactPhone: string
  contactEmail: string
  status: 'missing' | 'found' | 'safe'
  createdAt: string
  updatedAt: string
  image?: string
  notes?: string
}

interface AlertCache {
  id: string
  data: unknown
  timestamp: string
}

interface ShelterCache {
  id: string
  data: unknown
  timestamp: string
}

interface DisasterReliefDB extends DBSchema {
  missingPersons: {
    key: number
    value: MissingPerson
    indexes: { 'by-status': string; 'by-name': string }
  }
  alertCache: {
    key: string
    value: AlertCache
  }
  shelterCache: {
    key: string
    value: ShelterCache
  }
}

let dbPromise: Promise<IDBPDatabase<DisasterReliefDB>> | null = null

function getDB(): Promise<IDBPDatabase<DisasterReliefDB>> {
  if (!dbPromise) {
    dbPromise = openDB<DisasterReliefDB>('disaster-relief-db', 1, {
      upgrade(db) {
        // Missing Persons store
        if (!db.objectStoreNames.contains('missingPersons')) {
          const missingPersonsStore = db.createObjectStore('missingPersons', {
            keyPath: 'id',
            autoIncrement: true
          })
          missingPersonsStore.createIndex('by-status', 'status')
          missingPersonsStore.createIndex('by-name', 'name')
        }

        // Alert cache store
        if (!db.objectStoreNames.contains('alertCache')) {
          db.createObjectStore('alertCache', { keyPath: 'id' })
        }

        // Shelter cache store
        if (!db.objectStoreNames.contains('shelterCache')) {
          db.createObjectStore('shelterCache', { keyPath: 'id' })
        }
      }
    })
  }
  return dbPromise
}

// Missing Persons CRUD operations
export const missingPersonsDB = {
  async add(person: Omit<MissingPerson, 'id' | 'createdAt' | 'updatedAt'>): Promise<number> {
    const db = await getDB()
    const now = new Date().toISOString()
    const newPerson: Omit<MissingPerson, 'id'> = {
      ...person,
      createdAt: now,
      updatedAt: now
    }
    return await db.add('missingPersons', newPerson as MissingPerson)
  },

  async getAll(): Promise<MissingPerson[]> {
    const db = await getDB()
    return await db.getAll('missingPersons')
  },

  async getById(id: number): Promise<MissingPerson | undefined> {
    const db = await getDB()
    return await db.get('missingPersons', id)
  },

  async update(id: number, updates: Partial<MissingPerson>): Promise<void> {
    const db = await getDB()
    const existing = await db.get('missingPersons', id)
    if (existing) {
      const updated = {
        ...existing,
        ...updates,
        updatedAt: new Date().toISOString()
      }
      await db.put('missingPersons', updated)
    }
  },

  async delete(id: number): Promise<void> {
    const db = await getDB()
    await db.delete('missingPersons', id)
  },

  async getByStatus(status: string): Promise<MissingPerson[]> {
    const db = await getDB()
    return await db.getAllFromIndex('missingPersons', 'by-status', status)
  },

  async searchByName(name: string): Promise<MissingPerson[]> {
    const db = await getDB()
    const all = await db.getAll('missingPersons')
    return all.filter(person => 
      person.name.toLowerCase().includes(name.toLowerCase())
    )
  }
}

// Alert cache operations
export const alertCache = {
  async set(key: string, data: unknown): Promise<void> {
    const db = await getDB()
    await db.put('alertCache', {
      id: key,
      data,
      timestamp: new Date().toISOString()
    })
  },

  async get(key: string): Promise<unknown | null> {
    const db = await getDB()
    const cached = await db.get('alertCache', key)
    return cached ? cached.data : null
  },

  async getAll(): Promise<AlertCache[]> {
    const db = await getDB()
    return await db.getAll('alertCache')
  },

  async clear(): Promise<void> {
    const db = await getDB()
    await db.clear('alertCache')
  }
}

// Shelter cache operations
export const shelterCache = {
  async set(key: string, data: unknown): Promise<void> {
    const db = await getDB()
    await db.put('shelterCache', {
      id: key,
      data,
      timestamp: new Date().toISOString()
    })
  },

  async get(key: string): Promise<unknown | null> {
    const db = await getDB()
    const cached = await db.get('shelterCache', key)
    return cached ? cached.data : null
  },

  async getAll(): Promise<ShelterCache[]> {
    const db = await getDB()
    return await db.getAll('shelterCache')
  },

  async clear(): Promise<void> {
    const db = await getDB()
    await db.clear('shelterCache')
  }
}

// Utility functions
export const dbUtils = {
  async clearAllData(): Promise<void> {
    const db = await getDB()
    await db.clear('missingPersons')
    await db.clear('alertCache')
    await db.clear('shelterCache')
  },

  async getStorageSize(): Promise<{ used: number; available: number }> {
    if ('storage' in navigator && 'estimate' in navigator.storage) {
      const estimate = await navigator.storage.estimate()
      return {
        used: estimate.usage || 0,
        available: estimate.quota || 0
      }
    }
    return { used: 0, available: 0 }
  },

  async isOffline(): Promise<boolean> {
    return !navigator.onLine
  }
}

export type { MissingPerson, AlertCache, ShelterCache }