// Enhanced export utilities for comprehensive reporting
import type { StockItem } from "./mock-data"
import type { BarangMasuk, BarangKeluar } from "./types"

export interface ReportOptions {
  dateFrom?: string
  dateTo?: string
  includeCharts?: boolean
  format: "csv" | "excel"
}

export function generateStockReport(data: StockItem[], options: ReportOptions = { format: "csv" }) {
  const headers = [
    "Kode Barang",
    "Nama Barang",
    "Stok Masuk",
    "Stok Keluar",
    "Stok Akhir",
    "Status Stok",
    "Loker",
    "Batch",
    "Tanggal Update",
  ]

  const rows = data.map((item) => [
    item.kodeBarang,
    item.namaBarang,
    item.stokMasuk.toString(),
    item.stokKeluar.toString(),
    item.stokAkhir.toString(),
    item.stokAkhir <= 10 ? "Kritis" : item.stokAkhir <= 25 ? "Rendah" : "Normal",
    item.loker,
    item.batch,
    new Date(item.tanggalUpdate).toLocaleDateString("id-ID"),
  ])

  return generateCSV(headers, rows)
}

export function generateTransactionReport(
  masuk: BarangMasuk[],
  keluar: BarangKeluar[],
  options: ReportOptions = { format: "csv" },
) {
  const headers = [
    "Tanggal",
    "Tipe Transaksi",
    "Kode Barang",
    "Nama Barang",
    "Jumlah",
    "Loker",
    "Batch",
    "Detail Tambahan",
  ]

  const masukRows = masuk.map((item) => [
    new Date(item.tanggal).toLocaleDateString("id-ID"),
    "Barang Masuk",
    item.kodeBarang,
    item.namaBarang,
    item.jumlahMasuk.toString(),
    item.loker,
    item.batch,
    "-",
  ])

  const keluarRows = keluar.map((item) => [
    new Date(item.tanggal).toLocaleDateString("id-ID"),
    "Barang Keluar",
    item.kodeBarang,
    item.namaBarang,
    item.jumlahKeluar.toString(),
    item.loker,
    item.batch,
    `Mesin: ${item.mesin}, GI: ${item.nomorGI}, Alasan: ${item.alasan}`,
  ])

  const allRows = [...masukRows, ...keluarRows].sort((a, b) => new Date(b[0]).getTime() - new Date(a[0]).getTime())

  return generateCSV(headers, allRows)
}

export function generateSummaryReport(stockData: StockItem[], masuk: BarangMasuk[], keluar: BarangKeluar[]) {
  const totalStok = stockData.reduce((sum, item) => sum + item.stokAkhir, 0)
  const totalMasuk = masuk.reduce((sum, item) => sum + item.jumlahMasuk, 0)
  const totalKeluar = keluar.reduce((sum, item) => sum + item.jumlahKeluar, 0)
  const stokRendah = stockData.filter((item) => item.stokAkhir <= 25).length
  const stokKritis = stockData.filter((item) => item.stokAkhir <= 10).length

  const headers = ["Metrik", "Nilai", "Keterangan"]
  const rows = [
    ["Total Item Barang", stockData.length.toString(), "Jumlah jenis barang"],
    ["Total Stok Akhir", totalStok.toLocaleString("id-ID"), "Unit"],
    ["Total Barang Masuk", totalMasuk.toLocaleString("id-ID"), "Unit (periode ini)"],
    ["Total Barang Keluar", totalKeluar.toLocaleString("id-ID"), "Unit (periode ini)"],
    ["Barang Stok Rendah", stokRendah.toString(), "≤ 25 unit"],
    ["Barang Stok Kritis", stokKritis.toString(), "≤ 10 unit"],
    ["Tingkat Perputaran", ((totalKeluar / totalStok) * 100).toFixed(2) + "%", "Keluar/Total Stok"],
  ]

  return generateCSV(headers, rows)
}

function generateCSV(headers: string[], rows: string[][]) {
  const csvContent = [headers.join(","), ...rows.map((row) => row.map((cell) => `"${cell}"`).join(","))].join("\n")

  return csvContent
}

export function downloadFile(content: string, filename: string, type = "text/csv") {
  const blob = new Blob([content], { type })
  const url = window.URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = filename
  a.click()
  window.URL.revokeObjectURL(url)
}

export function generateReportFilename(type: string, format = "csv") {
  const date = new Date().toISOString().split("T")[0]
  const time = new Date().toTimeString().split(" ")[0].replace(/:/g, "")
  return `${type}_${date}_${time}.${format}`
}
