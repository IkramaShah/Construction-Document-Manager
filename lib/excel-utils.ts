import * as XLSX from "xlsx"
import type { DocumentLogEntry } from "@/types/document"

export const exportToExcel = (data: DocumentLogEntry[], filename = "document_log"): void => {
  const worksheet = XLSX.utils.json_to_sheet(data)
  const workbook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(workbook, worksheet, "Document Log")

  const wbout = XLSX.write(workbook, { bookType: "xlsx", type: "array" })
  const blob = new Blob([wbout], { type: "application/octet-stream" })
  const url = URL.createObjectURL(blob)

  const a = document.createElement("a")
  a.href = url
  a.download = `${filename}.xlsx`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

export const importFromExcel = (file: File): Promise<DocumentLogEntry[]> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const data = e.target?.result
        if (!data) {
          reject(new Error("File data is empty or could not be read."))
          return
        }
        const workbook = XLSX.read(data, { type: "array" })
        const sheetName = workbook.SheetNames[0]
        const worksheet = workbook.Sheets[sheetName]
        const json: any[] = XLSX.utils.sheet_to_json(worksheet)

        console.log("Raw JSON from Excel:", json) // Log raw JSON for debugging

        // Helper to get value from common header names (case-insensitive and with/without spaces)
        const getHeaderValue = (obj: any, keys: string[]) => {
          for (const key of keys) {
            // Try exact match
            if (obj[key] !== undefined) return obj[key]
            // Try case-insensitive match
            const lowerCaseKey = key.toLowerCase()
            for (const objKey in obj) {
              if (objKey.toLowerCase() === lowerCaseKey) {
                return obj[objKey]
              }
            }
            // Try removing spaces and then case-insensitive match
            const noSpaceKey = key.replace(/\s/g, "")
            for (const objKey in obj) {
              if (objKey.replace(/\s/g, "").toLowerCase() === noSpaceKey.toLowerCase()) {
                return obj[objKey]
              }
            }
          }
          return undefined
        }

        // Function to parse date, handling potential Excel number format or string
        const parseExcelDate = (excelDate: any): string | undefined => {
          if (typeof excelDate === "number") {
            // Excel date number (days since 1900-01-01 or 1904-01-01)
            // Assuming 1900 date system (Windows default)
            try {
              const date = XLSX.SSF.parse_date_code(excelDate)
              if (date && !isNaN(date.y) && !isNaN(date.m) && !isNaN(date.d)) {
                return `${date.y}-${String(date.m).padStart(2, "0")}-${String(date.d).padStart(2, "0")}`
              }
            } catch (e) {
              console.warn("Failed to parse Excel number date:", excelDate, e)
            }
          } else if (typeof excelDate === "string" && excelDate) {
            // Try to parse as string
            const dateObj = new Date(excelDate)
            if (!isNaN(dateObj.getTime())) {
              return dateObj.toISOString().split("T")[0]
            }
          }
          return undefined
        }

        const importedEntries: DocumentLogEntry[] = json.map((row: any) => {
          const entry: DocumentLogEntry = {
            // Ensure ID is always a string, even if it comes as a number from Excel
            id: String(getHeaderValue(row, ["id", "ID"]) || crypto.randomUUID()),
            drawingNo: getHeaderValue(row, ["Drawing No", "DrawingNo", "drawingNo", "drawing_no"]) || "",
            revision: getHeaderValue(row, ["Revision", "Rev", "revision"]) || "",
            status: getHeaderValue(row, ["Status", "status"]) || "Pending",
            description: getHeaderValue(row, ["Description", "description"]) || "",
            date: parseExcelDate(getHeaderValue(row, ["Date", "date"])) || new Date().toISOString().split("T")[0],
            submittalDate: parseExcelDate(
              getHeaderValue(row, ["Submittal Date", "SubmittalDate", "submittalDate", "submittal_date"]),
            ),
            receivedDate: parseExcelDate(
              getHeaderValue(row, ["Received Date", "ReceivedDate", "receivedDate", "received_date"]),
            ),
            comments: getHeaderValue(row, ["Comments", "comments"]) || "",
          }
          return entry
        })

        console.log("Mapped imported entries:", importedEntries) // Log mapped entries for debugging
        resolve(importedEntries)
      } catch (error) {
        console.error("Error during Excel import processing:", error)
        reject(
          new Error(
            "Failed to parse Excel file. Please ensure it is a valid format and column headers match. Details: " +
              (error as Error).message,
          ),
        )
      }
    }
    reader.onerror = (error) => {
      console.error("Error reading file:", error)
      reject(new Error("Failed to read file: " + (error as Error).message))
    }
    reader.readAsArrayBuffer(file)
  })
}
