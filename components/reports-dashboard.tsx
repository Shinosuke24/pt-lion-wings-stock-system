"use client"

import { useState } from "react"
import {
  Download,
  FileText,
  BarChart3,
  Calendar,
  Package,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  FileSpreadsheet,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { mockStockData } from "@/lib/mock-data"
import type { FormHistory } from "@/lib/types"
import {
  generateStockReport,
  generateTransactionReport,
  generateSummaryReport,
  downloadFile,
  generateReportFilename,
} from "@/lib/export-utils"

interface ReportsDashboardProps {
  formHistory: FormHistory
}

export function ReportsDashboard({ formHistory }: ReportsDashboardProps) {
  const [reportType, setReportType] = useState<"stock" | "transactions" | "summary">("stock")
  const [dateFrom, setDateFrom] = useState("")
  const [dateTo, setDateTo] = useState("")
  const [includeCharts, setIncludeCharts] = useState(false)

  const filterByDateRange = <T extends { tanggal: string }>(items: T[]) => {
    if (!dateFrom && !dateTo) return items

    return items.filter((item) => {
      const itemDate = new Date(item.tanggal)
      const fromDate = dateFrom ? new Date(dateFrom) : new Date("1900-01-01")
      const toDate = dateTo ? new Date(dateTo) : new Date("2100-12-31")

      return itemDate >= fromDate && itemDate <= toDate
    })
  }

  const generateReport = () => {
    let content: string
    let filename: string

    switch (reportType) {
      case "stock":
        content = generateStockReport(mockStockData, {
          dateFrom,
          dateTo,
          includeCharts,
          format: "csv",
        })
        filename = generateReportFilename("laporan_stok")
        break

      case "transactions":
        const filteredMasuk = filterByDateRange(formHistory.barangMasuk)
        const filteredKeluar = filterByDateRange(formHistory.barangKeluar)
        content = generateTransactionReport(filteredMasuk, filteredKeluar, {
          dateFrom,
          dateTo,
          includeCharts,
          format: "csv",
        })
        filename = generateReportFilename("laporan_transaksi")
        break

      case "summary":
        content = generateSummaryReport(mockStockData, formHistory.barangMasuk, formHistory.barangKeluar)
        filename = generateReportFilename("laporan_ringkasan")
        break

      default:
        return
    }

    downloadFile(content, filename)
  }

  const quickExports = [
    {
      title: "Stok Rendah",
      description: "Barang dengan stok ≤ 25 unit",
      icon: AlertTriangle,
      color: "text-destructive",
      action: () => {
        const lowStock = mockStockData.filter((item) => item.stokAkhir <= 25)
        const content = generateStockReport(lowStock)
        downloadFile(content, generateReportFilename("stok_rendah"))
      },
    },
    {
      title: "Transaksi Hari Ini",
      description: "Semua transaksi hari ini",
      icon: Calendar,
      color: "text-primary",
      action: () => {
        const today = new Date().toISOString().split("T")[0]
        const todayMasuk = formHistory.barangMasuk.filter((item) => item.tanggal === today)
        const todayKeluar = formHistory.barangKeluar.filter((item) => item.tanggal === today)
        const content = generateTransactionReport(todayMasuk, todayKeluar)
        downloadFile(content, generateReportFilename("transaksi_hari_ini"))
      },
    },
    {
      title: "Ringkasan Lengkap",
      description: "Laporan ringkasan semua data",
      icon: BarChart3,
      color: "text-secondary",
      action: () => {
        const content = generateSummaryReport(mockStockData, formHistory.barangMasuk, formHistory.barangKeluar)
        downloadFile(content, generateReportFilename("ringkasan_lengkap"))
      },
    },
  ]

  const reportStats = {
    totalItems: mockStockData.length,
    totalTransactions: formHistory.barangMasuk.length + formHistory.barangKeluar.length,
    lowStockItems: mockStockData.filter((item) => item.stokAkhir <= 25).length,
    totalStockValue: mockStockData.reduce((sum, item) => sum + item.stokAkhir, 0),
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-foreground">Laporan & Export</h2>
        <p className="text-muted-foreground">Generate dan download laporan komprehensif</p>
      </div>

      {/* Report Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Item</p>
                <p className="text-2xl font-bold">{reportStats.totalItems}</p>
              </div>
              <Package className="h-8 w-8 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Transaksi</p>
                <p className="text-2xl font-bold">{reportStats.totalTransactions}</p>
              </div>
              <FileText className="h-8 w-8 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Stok Rendah</p>
                <p className="text-2xl font-bold text-destructive">{reportStats.lowStockItems}</p>
              </div>
              <AlertTriangle className="h-8 w-8 text-destructive" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Stok</p>
                <p className="text-2xl font-bold">{reportStats.totalStockValue.toLocaleString("id-ID")}</p>
              </div>
              <TrendingUp className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Export Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Export Cepat</CardTitle>
          <CardDescription>Download laporan yang sering digunakan</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {quickExports.map((export_, index) => (
              <div key={index} className="border rounded-lg p-4 hover:bg-muted/50 transition-colors">
                <div className="flex items-start space-x-3">
                  <export_.icon className={`h-6 w-6 ${export_.color} mt-1`} />
                  <div className="flex-1">
                    <h4 className="font-medium">{export_.title}</h4>
                    <p className="text-sm text-muted-foreground mb-3">{export_.description}</p>
                    <Button size="sm" variant="outline" onClick={export_.action} className="w-full bg-transparent">
                      <Download className="h-4 w-4 mr-2" />
                      Download
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Custom Report Generator */}
      <Card>
        <CardHeader>
          <CardTitle>Generator Laporan Kustom</CardTitle>
          <CardDescription>Buat laporan sesuai kebutuhan dengan filter khusus</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <Label htmlFor="reportType">Jenis Laporan</Label>
                <Select
                  value={reportType}
                  onValueChange={(value: "stock" | "transactions" | "summary") => setReportType(value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih jenis laporan" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="stock">Laporan Stok Barang</SelectItem>
                    <SelectItem value="transactions">Laporan Transaksi</SelectItem>
                    <SelectItem value="summary">Laporan Ringkasan</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="dateFrom">Tanggal Mulai</Label>
                  <Input id="dateFrom" type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} />
                </div>
                <div>
                  <Label htmlFor="dateTo">Tanggal Selesai</Label>
                  <Input id="dateTo" type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} />
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="includeCharts"
                  checked={includeCharts}
                  onCheckedChange={(checked) => setIncludeCharts(checked as boolean)}
                />
                <Label htmlFor="includeCharts">Sertakan data untuk grafik</Label>
              </div>
            </div>

            <div className="space-y-4">
              <div className="border rounded-lg p-4 bg-muted/20">
                <h4 className="font-medium mb-2">Preview Laporan</h4>
                <div className="text-sm text-muted-foreground space-y-1">
                  <p>
                    <strong>Jenis:</strong>{" "}
                    {reportType === "stock"
                      ? "Laporan Stok Barang"
                      : reportType === "transactions"
                        ? "Laporan Transaksi"
                        : "Laporan Ringkasan"}
                  </p>
                  <p>
                    <strong>Periode:</strong>{" "}
                    {dateFrom && dateTo
                      ? `${dateFrom} s/d ${dateTo}`
                      : dateFrom
                        ? `Mulai ${dateFrom}`
                        : dateTo
                          ? `Sampai ${dateTo}`
                          : "Semua periode"}
                  </p>
                  <p>
                    <strong>Format:</strong> CSV (Excel Compatible)
                  </p>
                  <p>
                    <strong>Estimasi Baris:</strong>{" "}
                    {reportType === "stock"
                      ? mockStockData.length
                      : reportType === "transactions"
                        ? formHistory.barangMasuk.length + formHistory.barangKeluar.length
                        : 7}
                  </p>
                </div>
              </div>

              <Button onClick={generateReport} className="w-full" size="lg">
                <FileSpreadsheet className="h-5 w-5 mr-2" />
                Generate & Download Laporan
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Report Templates */}
      <Card>
        <CardHeader>
          <CardTitle>Template Laporan</CardTitle>
          <CardDescription>Template Excel untuk input data manual</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="border rounded-lg p-4">
              <div className="flex items-center space-x-3 mb-3">
                <TrendingUp className="h-6 w-6 text-green-500" />
                <div>
                  <h4 className="font-medium">Template Barang Masuk</h4>
                  <p className="text-sm text-muted-foreground">Format untuk input barang masuk</p>
                </div>
              </div>
              <Button
                variant="outline"
                size="sm"
                className="w-full bg-transparent"
                onClick={() => {
                  const content =
                    "Tanggal,Kode Barang,Nama Barang,Jumlah Masuk,Loker,Batch\n2024-01-15,LW001,Deterjen Bubuk 1kg,100,A1,B001"
                  downloadFile(content, "template_barang_masuk.csv")
                }}
              >
                <Download className="h-4 w-4 mr-2" />
                Download Template
              </Button>
            </div>

            <div className="border rounded-lg p-4">
              <div className="flex items-center space-x-3 mb-3">
                <TrendingDown className="h-6 w-6 text-blue-500" />
                <div>
                  <h4 className="font-medium">Template Barang Keluar</h4>
                  <p className="text-sm text-muted-foreground">Format untuk input barang keluar</p>
                </div>
              </div>
              <Button
                variant="outline"
                size="sm"
                className="w-full bg-transparent"
                onClick={() => {
                  const content =
                    "Tanggal,Kode Barang,Nama Barang,Jumlah Keluar,Mesin,Alasan,Nomor GI,Loker,Batch\n2024-01-15,LW001,Deterjen Bubuk 1kg,50,M001,Produksi,GI001,A1,B001"
                  downloadFile(content, "template_barang_keluar.csv")
                }}
              >
                <Download className="h-4 w-4 mr-2" />
                Download Template
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
