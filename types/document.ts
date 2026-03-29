export interface DocumentLogEntry {
  id: string
  drawingNo: string
  revision: string
  status: "Pending" | "Approved" | "Rejected" | "For Review"
  description: string
  date: string // ISO date string
  submittalDate?: string
  receivedDate?: string
  comments?: string
}
