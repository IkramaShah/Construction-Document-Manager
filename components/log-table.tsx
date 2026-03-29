"use client"

import { useState, useMemo } from "react"
import type { DocumentLogEntry } from "@/types/document"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Edit, Trash2, FileText, Mail } from "lucide-react"
import { generateSubmittalPdf } from "@/lib/pdf-utils"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"

interface LogTableProps {
  entries: DocumentLogEntry[]
  onEdit: (entry: DocumentLogEntry) => void
  onDelete: (id: string) => void
}

export function LogTable({ entries, onEdit, onDelete }: LogTableProps) {
  const [searchTerm, setSearchTerm] = useState("")
  const [filterStatus, setFilterStatus] = useState<string>("All")

  const filteredEntries = useMemo(() => {
    return entries.filter((entry) => {
      const matchesSearch = searchTerm
        ? Object.values(entry).some((value) => String(value).toLowerCase().includes(searchTerm.toLowerCase()))
        : true

      const matchesStatus = filterStatus === "All" || entry.status === filterStatus

      return matchesSearch && matchesStatus
    })
  }, [entries, searchTerm, filterStatus])

  const handleGeneratePdf = (entry: DocumentLogEntry) => {
    generateSubmittalPdf(entry)
  }

  const handleEmailSubmittal = (entry: DocumentLogEntry) => {
    const subject = encodeURIComponent(`Submittal for Drawing No: ${entry.drawingNo} Rev: ${entry.revision}`)
    const body = encodeURIComponent(
      `Dear Team,\n\nPlease find the submittal for Drawing No: ${entry.drawingNo}, Revision: ${entry.revision} attached/for your review.\n\nDescription: ${entry.description}\nStatus: ${entry.status}\nDate: ${entry.date}\n\nComments: ${entry.comments || "N/A"}\n\nRegards,\n[Your Name]`,
    )
    window.open(`mailto:?subject=${subject}&body=${body}`)
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-4">
        <Input
          placeholder="Search by Drawing No, Revision, Status, etc."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="flex-1"
        />
        <Select value={filterStatus} onValueChange={setFilterStatus}>
          <SelectTrigger className="w-[180px] sm:w-[150px] shrink-0">
            <SelectValue placeholder="Filter by Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="All">All Statuses</SelectItem>
            <SelectItem value="Pending">Pending</SelectItem>
            <SelectItem value="Approved">Approved</SelectItem>
            <SelectItem value="Rejected">Rejected</SelectItem>
            <SelectItem value="For Review">For Review</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="rounded-md border overflow-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[120px]">Drawing No</TableHead>
              <TableHead className="w-[80px]">Revision</TableHead>
              <TableHead className="w-[100px]">Status</TableHead>
              <TableHead className="min-w-[200px]">Description</TableHead>
              <TableHead className="w-[100px]">Date</TableHead>
              <TableHead className="w-[120px]">Submittal Date</TableHead>
              <TableHead className="w-[120px]">Received Date</TableHead>
              <TableHead className="min-w-[150px]">Comments</TableHead>
              <TableHead className="text-right w-[180px]">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredEntries.length > 0 ? (
              filteredEntries.map((entry) => (
                <TableRow key={entry.id}>
                  <TableCell className="font-medium">{entry.drawingNo}</TableCell>
                  <TableCell>{entry.revision}</TableCell>
                  <TableCell>{entry.status}</TableCell>
                  <TableCell className="max-w-[200px] truncate">{entry.description}</TableCell>
                  <TableCell>{entry.date}</TableCell>
                  <TableCell>{entry.submittalDate || "N/A"}</TableCell>
                  <TableCell>{entry.receivedDate || "N/A"}</TableCell>
                  <TableCell className="max-w-[150px] truncate">{entry.comments || "N/A"}</TableCell>
                  <TableCell className="text-right flex gap-2 justify-end">
                    <Button variant="outline" size="icon" onClick={() => onEdit(entry)} title="Edit">
                      <Edit className="h-4 w-4" />
                      <span className="sr-only">Edit</span>
                    </Button>
                    <Button variant="outline" size="icon" onClick={() => handleGeneratePdf(entry)} title="Generate PDF">
                      <FileText className="h-4 w-4" />
                      <span className="sr-only">Generate PDF</span>
                    </Button>
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => handleEmailSubmittal(entry)}
                      title="Email Submittal"
                    >
                      <Mail className="h-4 w-4" />
                      <span className="sr-only">Email Submittal</span>
                    </Button>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="destructive" size="icon" title="Delete">
                          <Trash2 className="h-4 w-4" />
                          <span className="sr-only">Delete</span>
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                          <AlertDialogDescription>
                            This action cannot be undone. This will permanently delete the document entry.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => {
                              console.log("Deleting entry with ID:", entry.id) // Log ID before calling onDelete
                              onDelete(entry.id)
                            }}
                          >
                            Delete
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={9} className="h-24 text-center">
                  No document entries found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
