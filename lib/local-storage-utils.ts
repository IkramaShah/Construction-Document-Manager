import type { DocumentLogEntry } from "@/types/document"

const LOCAL_STORAGE_KEY = "construction_document_log"

export const getLogEntries = (): DocumentLogEntry[] => {
  if (typeof window === "undefined") return []
  try {
    const storedData = localStorage.getItem(LOCAL_STORAGE_KEY)
    const entries: DocumentLogEntry[] = storedData ? JSON.parse(storedData) : []
    // Ensure all IDs are strings upon retrieval from local storage
    return entries.map((entry) => ({
      ...entry,
      id: String(entry.id), // Explicitly convert ID to string
    }))
  } catch (error) {
    console.error("Failed to retrieve log entries from LocalStorage:", error)
    return []
  }
}

export const saveLogEntries = (entries: DocumentLogEntry[]): void => {
  if (typeof window === "undefined") return
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(entries))
  } catch (error) {
    console.error("Failed to save log entries to LocalStorage:", error)
  }
}

export const addLogEntry = (newEntry: DocumentLogEntry): DocumentLogEntry[] => {
  const currentEntries = getLogEntries()
  const updatedEntries = [...currentEntries, newEntry]
  saveLogEntries(updatedEntries)
  return updatedEntries
}

export const updateLogEntry = (id: string, updatedEntry: DocumentLogEntry): DocumentLogEntry[] => {
  const currentEntries = getLogEntries()
  const updatedEntries = currentEntries.map((entry) => (entry.id === id ? { ...entry, ...updatedEntry } : entry))
  saveLogEntries(updatedEntries)
  return updatedEntries
}

export const deleteLogEntry = (id: string): DocumentLogEntry[] => {
  if (typeof id !== "string" || !id) {
    console.error("Invalid ID provided for deletion:", id)
    // Return current entries if ID is invalid to prevent accidental mass deletion
    return getLogEntries()
  }
  const currentEntries = getLogEntries()
  console.log(
    "Current entries before deletion:",
    currentEntries.map((e) => e.id),
  )
  console.log("Attempting to delete ID:", id)

  // Normalize the ID to be deleted (trim whitespace and convert to lowercase)
  const normalizedIdToDelete = id.trim().toLowerCase()

  const updatedEntries = currentEntries.filter((entry) => {
    // Normalize each entry's ID for comparison
    const normalizedEntryId = String(entry.id).trim().toLowerCase()
    return normalizedEntryId !== normalizedIdToDelete
  })

  console.log(
    "Entries after filter:",
    updatedEntries.map((e) => e.id),
  )
  saveLogEntries(updatedEntries)
  return updatedEntries
}
