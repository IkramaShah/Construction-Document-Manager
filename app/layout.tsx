import type React from "react"
import "./globals.css"
import { Inter } from "next/font/google"
import { cn } from "@/lib/utils"
import { ThemeProvider } from "@/components/theme-provider" // Import the ThemeProvider
import { Toaster } from "@/components/ui/toaster" // Assuming you have a Toaster for toasts

const inter = Inter({ subsets: ["latin"] })

export const metadata = {
  title: "Construction Document Manager",
  description: "Manage your construction documents with ease.",
    generator: 'v0.dev'
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={cn("min-h-screen bg-background font-sans antialiased", inter.className)}>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          {children}
        </ThemeProvider>
        <Toaster /> {/* Include the Toaster component here */}
      </body>
    </html>
  )
}
