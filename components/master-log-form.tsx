"use client"

import type React from "react"
import { useState, useEffect } from "react"
import type { DocumentLogEntry } from "@/types/document"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { DatePicker } from "./date-picker"

interface MasterLogFormProps {
  isOpen: boolean
  onClose: () => void
  onSave: (entry: DocumentLogEntry) => void
  initialData?: DocumentLogEntry | null
}

export function MasterLogForm({ isOpen, onClose, onSave, initialData }: MasterLogFormProps) {
  const [drawingNo, setDrawingNo] = useState("")
  const [revision, setRevision] = useState("")
  const [status, setStatus] = useState<DocumentLogEntry["status"]>("Pending")
  const [description, setDescription] = useState("")
  const [date, setDate] = useState<Date | undefined>(new Date())
  const [submittalDate, setSubmittalDate] = useState<Date | undefined>(undefined)
  const [receivedDate, setReceivedDate] = useState<Date | undefined>(undefined)
  const [comments, setComments] = useState("")

  useEffect(() => {
    if (initialData) {
      setDrawingNo(initialData.drawingNo)
      setRevision(initialData.revision)
      setStatus(initialData.status)
      setDescription(initialData.description)
      setDate(initialData.date ? new Date(initialData.date) : undefined)
      setSubmittalDate(initialData.submittalDate ? new Date(initialData.submittalDate) : undefined)
      setReceivedDate(initialData.receivedDate ? new Date(initialData.receivedDate) : undefined)
      setComments(initialData.comments || "")
    } else {
      // Reset form for new entry
      setDrawingNo("")
      setRevision("")
      setStatus("Pending")
      setDescription("")
      setDate(new Date())
      setSubmittalDate(undefined)
      setReceivedDate(undefined)
      setComments("")
    }
  }, [initialData, isOpen])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!drawingNo || !revision || !date) {
      alert("Drawing No, Revision, and Date are required.")
      return
    }

    const newEntry: DocumentLogEntry = {
      id: initialData?.id || crypto.randomUUID(),
      drawingNo,
      revision,
      status,
      description,
      date: date.toISOString().split("T")[0],
      submittalDate: submittalDate ? submittalDate.toISOString().split("T")[0] : undefined,
      receivedDate: receivedDate ? receivedDate.toISOString().split("T")[0] : undefined,
      comments,
    }
    onSave(newEntry)
    onClose()
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>{initialData ? "Edit Document Entry" : "Add New Document Entry"}</DialogTitle>
          <DialogDescription>
            {initialData
              ? "Edit the details of the document log entry."
              : "Fill in the details for a new document log entry."}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="drawingNo" className="text-right">
              Drawing No <span className="text-red-500">*</span>
            </Label>
            <Input
              id="drawingNo"
              value={drawingNo}
              onChange={(e) => setDrawingNo(e.target.value)}
              className="col-span-3"
              required
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="revision" className="text-right">
              Revision <span className="text-red-500">*</span>
            </Label>
            <Input
              id="revision"
              value={revision}
              onChange={(e) => setRevision(e.target.value)}
              className="col-span-3"
              required
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="status" className="text-right">
              Status
            </Label>
            <Select value={status} onValueChange={(value: DocumentLogEntry["status"]) => setStatus(value)}>
              <SelectTrigger id="status" className="col-span-3">
                <SelectValue placeholder="Select status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Pending">Pending</SelectItem>
                <SelectItem value="Approved">Approved</SelectItem>
                <SelectItem value="Rejected">Rejected</SelectItem>
                <SelectItem value="For Review">For Review</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="date" className="text-right">
              Date <span className="text-red-500">*</span>
            </Label>
            <div className="col-span-3">
              <DatePicker date={date} setDate={setDate} />
            </div>
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="submittalDate" className="text-right">
              Submittal Date
            </Label>
            <div className="col-span-3">
              <DatePicker date={submittalDate} setDate={setSubmittalDate} placeholder="Optional" />
            </div>
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="receivedDate" className="text-right">
              Received Date
            </Label>
            <div className="col-span-3">
              <DatePicker date={receivedDate} setDate={setReceivedDate} placeholder="Optional" />
            </div>
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="description" className="text-right">
              Description
            </Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="col-span-3"
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="comments" className="text-right">
              Comments
            </Label>
            <Textarea
              id="comments"
              value={comments}
              onChange={(e) => setComments(e.target.value)}
              className="col-span-3"
            />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit">{initialData ? "Save Changes" : "Add Entry"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
