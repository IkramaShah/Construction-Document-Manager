"use client"

import type React from "react"
import { useState, useEffect } from "react"
import type { DocumentLogEntry } from "@/types/document"
import { getLogEntries, saveLogEntries, addLogEntry, updateLogEntry, deleteLogEntry } from "@/lib/local-storage-utils"
import { exportToExcel, importFromExcel } from "@/lib/excel-utils"
import { MasterLogForm } from "@/components/master-log-form"
import { LogTable } from "@/components/log-table"
import { DashboardSummary } from "@/components/dashboard-summary"
import { Button } from "@/components/ui/button"
import { Plus, Upload, Download } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { testData } from "@/lib/test-data"
import { ThemeToggle } from "@/components/theme-toggle"

export default function DocumentManagementPage() {
  const [logEntries, setLogEntries] = useState<DocumentLogEntry[]>([])
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingEntry, setEditingEntry] = useState<DocumentLogEntry | null>(null)
  const { toast } = useToast()

  useEffect(() => {
    const storedEntries = getLogEntries()
    if (storedEntries.length === 0) {
      saveLogEntries(testData)
      setLogEntries(testData)
    } else {
      setLogEntries(storedEntries)
    }
  }, [])

  const handleSaveEntry = (entry: DocumentLogEntry) => {
    if (editingEntry) {
      setLogEntries(updateLogEntry(entry.id, entry))
      toast({
        title: "Entry Updated",
        description: `Document ${entry.drawingNo} Rev ${entry.revision} has been updated.`,
      })
    } else {
      setLogEntries(addLogEntry(entry))
      toast({
        title: "Entry Added",
        description: `New document ${entry.drawingNo} Rev ${entry.revision} has been added.`,
      })
    }
    setEditingEntry(null)
  }

  const handleEditEntry = (entry: DocumentLogEntry) => {
    setEditingEntry(entry)
    setIsFormOpen(true)
  }

  const handleDeleteEntry = (id: string) => {
    const updatedEntries = deleteLogEntry(id)
    setLogEntries(updatedEntries)
    toast({
      title: "Entry Deleted",
      description: "The document entry has been removed.",
      variant: "destructive",
    })
  }

  const handleExport = () => {
    exportToExcel(logEntries, "construction_document_log")
    toast({
      title: "Export Successful",
      description: "Document log exported to Excel.",
    })
  }

  const handleImport = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files
    if (!files || files.length === 0) {
      toast({
        title: "Import Failed",
        description: "No files selected for import.",
        variant: "destructive",
      })
      return
    }

    let allImportedEntries: DocumentLogEntry[] = []
    let successfulImports = 0
    let failedImports = 0

    for (let i = 0; i < files.length; i++) {
      const file = files[i]
      try {
        const importedData = await importFromExcel(file)
        if (Array.isArray(importedData) && importedData.length > 0) {
          allImportedEntries = allImportedEntries.concat(importedData)
          successfulImports++
        } else {
          console.warn(`File ${file.name} contained no valid data or was empty.`)
          failedImports++
        }
      } catch (error: any) {
        console.error(`Error importing file ${file.name}:`, error)
        failedImports++
      }
    }

    if (allImportedEntries.length > 0) {
      // Replace existing data with the combined data from all imported files
      saveLogEntries(allImportedEntries)
      setLogEntries(allImportedEntries)
      toast({
        title: "Import Successful",
        description: `${allImportedEntries.length} entries imported from ${successfulImports} file(s). ${failedImports > 0 ? `(${failedImports} file(s) failed or were empty)` : ""}`,
      })
    } else {
      toast({
        title: "Import Failed",
        description: "No valid data could be imported from the selected files. Please check their format and content.",
        variant: "destructive",
      })
    }
    // Clear the file input value to allow re-importing the same files
    event.target.value = ""
  }

  return (
    <div className="container mx-auto py-8 px-4 md:px-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-center flex-grow">Construction Document Management</h1>
        <ThemeToggle />
      </div>

      <DashboardSummary entries={logEntries} />

      <div className="flex flex-wrap gap-4 justify-end mb-6 mt-8">
        <Button
          onClick={() => {
            setEditingEntry(null)
            setIsFormOpen(true)
          }}
        >
          <Plus className="mr-2 h-4 w-4" /> Add New Entry
        </Button>
        <Button variant="outline" onClick={handleExport}>
          <Download className="mr-2 h-4 w-4" /> Export to Excel
        </Button>
        <label
          htmlFor="import-excel"
          className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-input bg-background hover:bg-accent hover:text-accent-foreground h-10 px-4 py-2 cursor-pointer"
        >
          <Upload className="mr-2 h-4 w-4" /> Import from Excel
          <input
            id="import-excel"
            type="file"
            accept=".xlsx, .xls"
            onChange={handleImport}
            className="hidden"
            multiple
          />{" "}
          {/* Added 'multiple' attribute */}
        </label>
      </div>

      <LogTable entries={logEntries} onEdit={handleEditEntry} onDelete={handleDeleteEntry} />

      <MasterLogForm
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        onSave={handleSaveEntry}
        initialData={editingEntry}
      />
    </div>
  )
}
