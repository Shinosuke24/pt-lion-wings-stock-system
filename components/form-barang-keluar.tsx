"use client"

import type React from "react"
import { useState } from "react"
import { ArrowLeft, Upload, Download, Plus, Trash2, CheckCircle, AlertCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { Alert, AlertDescription } from "@/components/ui/alert"
import type { BarangKeluar } from "@/lib/types"

interface FormBarangKeluarProps {
  onBack: () => void
  onSubmit: (data: BarangKeluar) => void
}

export function FormBarangKeluar({ onBack, onSubmit }: FormBarangKeluarProps) {
  const [formData, setFormData] = useState<BarangKeluar>({
    tanggal: new Date().toISOString().split("T")[0],
    kodeBarang: "",
    namaBarang: "",
    jumlahKeluar: 0,
    mesin: "",
    alasan: "",
    nomorGI: "",
    loker: "",
    batch: "",
    namaKaryawan: "",
  })

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [dragActive, setDragActive] = useState(false)
  const [uploadStatus, setUploadStatus] = useState<"idle" | "success" | "error">("idle")
  const [uploadMessage, setUploadMessage] = useState("")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1000))

    onSubmit({
      ...formData,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
    })

    // Reset form
    setFormData({
      tanggal: new Date().toISOString().split("T")[0],
      kodeBarang: "",
      namaBarang: "",
      jumlahKeluar: 0,
      mesin: "",
      alasan: "",
      nomorGI: "",
      loker: "",
      batch: "",
      namaKaryawan: "",
    })

    setIsSubmitting(false)
  }

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true)
    } else if (e.type === "dragleave") {
      setDragActive(false)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFiles(e.dataTransfer.files)
    }
  }

  const handleFiles = async (files: FileList) => {
    const file = files[0]

    setUploadStatus("idle")
    setUploadMessage("")

    // Validate file type
    const validTypes = [".xlsx", ".xls", ".csv"]
    const fileExtension = file.name.toLowerCase().substring(file.name.lastIndexOf("."))

    if (!validTypes.includes(fileExtension)) {
      setUploadStatus("error")
      setUploadMessage("Invalid file type. Please upload Excel (.xlsx, .xls) or CSV (.csv) files only.")
      return
    }

    // Validate file size (10MB limit)
    if (file.size > 10 * 1024 * 1024) {
      setUploadStatus("error")
      setUploadMessage("File size too large. Maximum file size is 10MB.")
      return
    }

    try {
      setUploadMessage("Processing file...")

      if (fileExtension === ".csv") {
        const text = await file.text()
        const lines = text.split("\n").filter((line) => line.trim())

        if (lines.length < 2) {
          throw new Error("File must contain header and at least one data row")
        }

        const dataLines = lines.slice(1) // Skip header row

        let processedCount = 0

        // Process each row
        for (const line of dataLines) {
          const values = line.split(",").map((v) => v.trim().replace(/"/g, ""))

          if (values.length >= 10 && values[0] && values[1] && values[2]) {
            const importedData: BarangKeluar = {
              id: `import_${Date.now()}_${processedCount}`,
              tanggal: values[0] || new Date().toISOString().split("T")[0],
              kodeBarang: values[1] || "",
              namaBarang: values[2] || "",
              jumlahKeluar: Number.parseInt(values[3]) || 0,
              mesin: values[4] || "",
              alasan: values[5] || "",
              nomorGI: values[6] || "",
              loker: values[7] || "",
              batch: values[8] || "",
              namaKaryawan: values[9] || "",
              createdAt: new Date().toISOString(),
            }

            // Submit each imported item
            onSubmit(importedData)
            processedCount++
          }
        }

        if (processedCount === 0) {
          throw new Error("No valid data rows found. Please check your file format.")
        }

        setUploadStatus("success")
        setUploadMessage(
          `✅ Successfully imported ${processedCount} records from ${file.name}! All data has been added to transaction history and stock items.`,
        )
      } else {
        const reader = new FileReader()

        reader.onload = async (event) => {
          try {
            const text = event.target?.result as string
            const lines = text.split("\n").filter((line) => line.trim())

            if (lines.length < 2) {
              throw new Error("File must contain header and at least one data row")
            }

            const dataLines = lines.slice(1) // Skip header row
            let processedCount = 0

            // Process each row
            for (const line of dataLines) {
              const values = line.split(/[,\t]/).map((v) => v.trim().replace(/"/g, ""))

              if (values.length >= 10 && values[0] && values[1] && values[2]) {
                const importedData: BarangKeluar = {
                  id: `import_${Date.now()}_${processedCount}`,
                  tanggal: values[0] || new Date().toISOString().split("T")[0],
                  kodeBarang: values[1] || "",
                  namaBarang: values[2] || "",
                  jumlahKeluar: Number.parseInt(values[3]) || 0,
                  mesin: values[4] || "",
                  alasan: values[5] || "",
                  nomorGI: values[6] || "",
                  loker: values[7] || "",
                  batch: values[8] || "",
                  namaKaryawan: values[9] || "",
                  createdAt: new Date().toISOString(),
                }

                onSubmit(importedData)
                processedCount++
              }
            }

            if (processedCount === 0) {
              throw new Error("No valid data rows found. Please check your file format.")
            }

            setUploadStatus("success")
            setUploadMessage(
              `✅ Successfully imported ${processedCount} records from ${file.name}! All data has been added to transaction history and stock items.`,
            )
          } catch (error) {
            setUploadStatus("error")
            setUploadMessage(
              `❌ Failed to process the file: ${error instanceof Error ? error.message : "Unknown error"}`,
            )
          }
        }

        reader.onerror = () => {
          setUploadStatus("error")
          setUploadMessage("❌ Failed to read the file. Please try again.")
        }

        reader.readAsText(file)
      }
    } catch (error) {
      setUploadStatus("error")
      setUploadMessage(`❌ Failed to process the file: ${error instanceof Error ? error.message : "Unknown error"}`)
    }
  }

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (files) {
      handleFiles(files)
      // Clear the file input
      e.target.value = ""
    }
  }

  const downloadTemplate = () => {
    const headers = "Date,Item Code,Item Name,Quantity Out,Machine,Reason,GI Number,Locker,Batch,Employee Name"
    const sampleRows = [
      "2024-01-15,LW001,Laundry Detergent 1kg,50,M001,Production,GI001,A1,B001,John Doe",
      "2024-01-15,LW002,Body Soap 200ml,30,M002,Distribution,GI002,A2,B002,Jane Smith",
      "2024-01-15,LW003,Shampoo Anti-Dandruff,25,M001,Quality Control,GI003,B1,B003,Ahmad Rahman",
    ]

    // Generate 47 more empty rows for admin to fill
    const emptyRows = Array.from(
      { length: 47 },
      (_, i) =>
        `2024-01-15,LW${String(i + 4).padStart(3, "0")},,0,M${String(Math.ceil((i + 4) / 10)).padStart(3, "0")},Production,GI${String(i + 4).padStart(3, "0")},A${Math.ceil((i + 4) / 10)},B${String(i + 4).padStart(3, "0")},`,
    )

    const csvContent = [headers, ...sampleRows, ...emptyRows].join("\n")

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = "outgoing_goods_template_50_rows.csv"
    a.click()
    window.URL.revokeObjectURL(url)
  }

  const clearForm = () => {
    setFormData({
      tanggal: new Date().toISOString().split("T")[0],
      kodeBarang: "",
      namaBarang: "",
      jumlahKeluar: 0,
      mesin: "",
      alasan: "",
      nomorGI: "",
      loker: "",
      batch: "",
      namaKaryawan: "",
    })
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center space-x-4">
          <Button variant="outline" size="sm" onClick={onBack} className="shrink-0 bg-transparent">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-foreground">Outgoing Goods Form</h2>
            <p className="text-sm sm:text-base text-muted-foreground">Input data for goods leaving the warehouse</p>
          </div>
        </div>
        <Button variant="outline" onClick={clearForm} className="shrink-0 bg-transparent">
          <Trash2 className="h-4 w-4 mr-2" />
          Clear Form
        </Button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Manual Input Form */}
        <div className="xl:col-span-2">
          <Card className="shadow-modern">
            <CardHeader>
              <CardTitle>Manual Input</CardTitle>
              <CardDescription>Fill the form manually for single item entry</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="tanggal">Date</Label>
                    <Input
                      id="tanggal"
                      type="date"
                      value={formData.tanggal}
                      onChange={(e) => setFormData({ ...formData, tanggal: e.target.value })}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="kodeBarang">Item Code</Label>
                    <Input
                      id="kodeBarang"
                      placeholder="Example: LW001"
                      value={formData.kodeBarang}
                      onChange={(e) => setFormData({ ...formData, kodeBarang: e.target.value })}
                      required
                    />
                  </div>

                  <div className="space-y-2 sm:col-span-2">
                    <Label htmlFor="namaBarang">Item Name</Label>
                    <Input
                      id="namaBarang"
                      placeholder="Example: Laundry Detergent 1kg"
                      value={formData.namaBarang}
                      onChange={(e) => setFormData({ ...formData, namaBarang: e.target.value })}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="jumlahKeluar">Quantity Outgoing</Label>
                    <Input
                      id="jumlahKeluar"
                      type="number"
                      min="1"
                      placeholder="0"
                      value={formData.jumlahKeluar || ""}
                      onChange={(e) => setFormData({ ...formData, jumlahKeluar: Number.parseInt(e.target.value) || 0 })}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="mesin">Machine</Label>
                    <Input
                      id="mesin"
                      placeholder="Example: M001"
                      value={formData.mesin}
                      onChange={(e) => setFormData({ ...formData, mesin: e.target.value })}
                      required
                    />
                  </div>

                  <div className="space-y-2 sm:col-span-2">
                    <Label htmlFor="namaKaryawan">Employee Name</Label>
                    <Input
                      id="namaKaryawan"
                      placeholder="Example: John Doe"
                      value={formData.namaKaryawan}
                      onChange={(e) => setFormData({ ...formData, namaKaryawan: e.target.value })}
                      required
                    />
                  </div>

                  <div className="space-y-2 sm:col-span-2">
                    <Label htmlFor="alasan">Reason</Label>
                    <Textarea
                      id="alasan"
                      placeholder="Example: For production batch B001"
                      value={formData.alasan}
                      onChange={(e) => setFormData({ ...formData, alasan: e.target.value })}
                      required
                      rows={3}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="nomorGI">GI Number</Label>
                    <Input
                      id="nomorGI"
                      placeholder="Example: GI001"
                      value={formData.nomorGI}
                      onChange={(e) => setFormData({ ...formData, nomorGI: e.target.value })}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="loker">Locker</Label>
                    <Input
                      id="loker"
                      placeholder="Example: A1"
                      value={formData.loker}
                      onChange={(e) => setFormData({ ...formData, loker: e.target.value })}
                      required
                    />
                  </div>

                  <div className="space-y-2 sm:col-span-2">
                    <Label htmlFor="batch">Batch</Label>
                    <Input
                      id="batch"
                      placeholder="Example: B001"
                      value={formData.batch}
                      onChange={(e) => setFormData({ ...formData, batch: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <Button type="submit" className="w-full" disabled={isSubmitting}>
                  <Plus className="h-4 w-4 mr-2" />
                  {isSubmitting ? "Saving..." : "Save Outgoing Goods"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* File Upload */}
        <div>
          <Card className="shadow-modern">
            <CardHeader>
              <CardTitle>Bulk Import</CardTitle>
              <CardDescription>Upload Excel file for bulk data entry</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div
                className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors ${
                  dragActive ? "border-primary bg-primary/5" : "border-border hover:border-primary/50"
                }`}
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
              >
                <Upload className={`h-8 w-8 mx-auto mb-2 ${dragActive ? "text-primary" : "text-muted-foreground"}`} />
                <p className="text-sm text-muted-foreground mb-2">
                  {dragActive ? "Drop file here" : "Drag & drop Excel file or click to browse"}
                </p>
                <Input
                  type="file"
                  accept=".xlsx,.xls,.csv"
                  onChange={handleFileUpload}
                  className="hidden"
                  id="file-upload-keluar"
                />
                <Label htmlFor="file-upload-keluar" className="cursor-pointer">
                  <Button variant="outline" size="sm" asChild>
                    <span>Choose File</span>
                  </Button>
                </Label>
              </div>

              {uploadStatus === "success" && (
                <Alert className="border-green-200 bg-green-50">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <AlertDescription className="text-green-800">{uploadMessage}</AlertDescription>
                </Alert>
              )}

              {uploadStatus === "error" && (
                <Alert className="border-red-200 bg-red-50">
                  <AlertCircle className="h-4 w-4 text-red-600" />
                  <AlertDescription className="text-red-800">{uploadMessage}</AlertDescription>
                </Alert>
              )}

              {uploadMessage && uploadStatus === "idle" && (
                <Alert>
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{uploadMessage}</AlertDescription>
                </Alert>
              )}

              <Button variant="outline" className="w-full bg-transparent" onClick={downloadTemplate}>
                <Download className="h-4 w-4 mr-2" />
                Download Excel Template
              </Button>

              <div className="text-xs text-muted-foreground">
                <p className="font-medium mb-1">Supported formats:</p>
                <ul className="space-y-1">
                  <li>• Excel (.xlsx, .xls)</li>
                  <li>• CSV (.csv)</li>
                  <li>• Maximum 10MB</li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
