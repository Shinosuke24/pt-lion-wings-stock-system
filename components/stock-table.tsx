"use client"

import { useState, useMemo, useEffect } from "react"
import { Search, Filter, AlertTriangle, Package, Download, Edit, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import type { FormHistory, BarangMasuk, BarangKeluar } from "@/lib/types"

interface StockTableProps {
  formHistory: FormHistory
  onEditStock?: (type: "masuk" | "keluar", data: BarangMasuk | BarangKeluar) => void
  onDeleteStock?: (type: "masuk" | "keluar", data: BarangMasuk | BarangKeluar) => void
}

export function StockTable({ formHistory, onEditStock, onDeleteStock }: StockTableProps) {
  const [searchTerm, setSearchTerm] = useState("")
  const [filterStatus, setFilterStatus] = useState<"all" | "low" | "normal">("all")
  const [sortBy, setSortBy] = useState<"name" | "stock" | "date">("name")
  const [animateCards, setAnimateCards] = useState(false)

  useEffect(() => {
    setAnimateCards(true)
  }, [])

  const stockData = useMemo(() => {
    const stockMap = new Map<
      string,
      {
        kodeBarang: string
        namaBarang: string
        stokMasuk: number
        stokKeluar: number
        stokAkhir: number
        loker: string
        batch: string
        tanggalUpdate: string
        lastMasukData?: BarangMasuk
        lastKeluarData?: BarangKeluar
      }
    >()

    // Process incoming goods
    formHistory.barangMasuk.forEach((item) => {
      const existing = stockMap.get(item.kodeBarang)
      if (existing) {
        existing.stokMasuk += item.jumlahMasuk
        existing.stokAkhir += item.jumlahMasuk
        if (item.tanggal > existing.tanggalUpdate) {
          existing.tanggalUpdate = item.tanggal
          existing.lastMasukData = item
        }
      } else {
        stockMap.set(item.kodeBarang, {
          kodeBarang: item.kodeBarang,
          namaBarang: item.namaBarang,
          stokMasuk: item.jumlahMasuk,
          stokKeluar: 0,
          stokAkhir: item.jumlahMasuk,
          loker: item.loker,
          batch: item.batch,
          tanggalUpdate: item.tanggal,
          lastMasukData: item,
        })
      }
    })

    // Process outgoing goods
    formHistory.barangKeluar.forEach((item) => {
      const existing = stockMap.get(item.kodeBarang)
      if (existing) {
        existing.stokKeluar += item.jumlahKeluar
        existing.stokAkhir -= item.jumlahKeluar
        if (item.tanggal > existing.tanggalUpdate) {
          existing.tanggalUpdate = item.tanggal
          existing.lastKeluarData = item
        }
      } else {
        stockMap.set(item.kodeBarang, {
          kodeBarang: item.kodeBarang,
          namaBarang: item.namaBarang,
          stokMasuk: 0,
          stokKeluar: item.jumlahKeluar,
          stokAkhir: -item.jumlahKeluar,
          loker: item.loker || "N/A",
          batch: item.batch || "N/A",
          tanggalUpdate: item.tanggal,
          lastKeluarData: item,
        })
      }
    })

    return Array.from(stockMap.values())
  }, [formHistory])

  const filteredData = stockData
    .filter((item) => {
      const matchesSearch =
        item.namaBarang.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.kodeBarang.toLowerCase().includes(searchTerm.toLowerCase())

      const matchesFilter =
        filterStatus === "all" ||
        (filterStatus === "low" && item.stokAkhir <= 25) ||
        (filterStatus === "normal" && item.stokAkhir > 25)

      return matchesSearch && matchesFilter
    })
    .sort((a, b) => {
      switch (sortBy) {
        case "name":
          return a.namaBarang.localeCompare(b.namaBarang)
        case "stock":
          return b.stokAkhir - a.stokAkhir
        case "date":
          return new Date(b.tanggalUpdate).getTime() - new Date(a.tanggalUpdate).getTime()
        default:
          return 0
      }
    })

  const getStockStatus = (stock: number) => {
    if (stock <= 10) return { label: "Kritis", variant: "destructive" as const }
    if (stock <= 25) return { label: "Rendah", variant: "secondary" as const }
    return { label: "Normal", variant: "default" as const }
  }

  const exportStock = () => {
    const csvContent = [
      "Kode Barang,Nama Barang,Stok Masuk,Stok Keluar,Stok Akhir,Loker,Batch,Tanggal Update",
      ...filteredData.map(
        (item) =>
          `${item.kodeBarang},${item.namaBarang},${item.stokMasuk},${item.stokKeluar},${item.stokAkhir},${item.loker},${item.batch},${item.tanggalUpdate}`,
      ),
    ].join("\n")

    const blob = new Blob([csvContent], { type: "text/csv" })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `stock_report_${new Date().toISOString().split("T")[0]}.csv`
    a.click()
    window.URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-6 relative">
      <div className="fixed inset-0 overflow-hidden pointer-events-none opacity-30">
        <div className="absolute -top-4 -right-4 w-72 h-72 bg-green-300 rounded-full mix-blend-multiply filter blur-xl animate-pulse"></div>
        <div className="absolute -bottom-8 -left-4 w-72 h-72 bg-blue-300 rounded-full mix-blend-multiply filter blur-xl animate-pulse animation-delay-2000"></div>
      </div>

      <div
        className={`flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between ${animateCards ? "animate-fade-in-up" : "opacity-0"}`}
      >
        <div>
          <h2 className="text-2xl font-bold text-foreground drop-shadow-sm">Stok Barang</h2>
          <p className="text-muted-foreground">Kelola dan pantau semua stok barang dari data transaksi</p>
        </div>
        <div className="flex gap-2">
          <Button
            onClick={exportStock}
            className="flex items-center gap-2 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 transition-all duration-300 transform hover:scale-105 active:scale-95 shadow-lg hover:shadow-xl hover:shadow-green-500/50"
          >
            <Download className="h-4 w-4" />
            Export Stok
          </Button>
        </div>
      </div>

      {/* Filters and Search */}
      <Card
        className={`border-green-200 shadow-xl hover:shadow-2xl transition-all duration-500 transform hover:scale-[1.02] bg-gradient-to-br from-white to-green-50 ${animateCards ? "animate-fade-in-up animation-delay-200" : "opacity-0"}`}
      >
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-green-800">
            <Filter className="h-5 w-5 animate-pulse" />
            Filter & Pencarian
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground animate-pulse" />
                <Input
                  placeholder="Cari nama barang atau kode barang..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 border-green-200 focus:border-green-500 transition-all duration-300 hover:border-green-300 focus:shadow-lg focus:shadow-green-500/20"
                />
              </div>
            </div>

            <Select value={filterStatus} onValueChange={(value: "all" | "low" | "normal") => setFilterStatus(value)}>
              <SelectTrigger className="w-full sm:w-48 border-green-200 hover:border-green-300 transition-all duration-300">
                <SelectValue placeholder="Filter Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Semua Status</SelectItem>
                <SelectItem value="low">Stok Rendah</SelectItem>
                <SelectItem value="normal">Stok Normal</SelectItem>
              </SelectContent>
            </Select>

            <Select value={sortBy} onValueChange={(value: "name" | "stock" | "date") => setSortBy(value)}>
              <SelectTrigger className="w-full sm:w-48 border-green-200 hover:border-green-300 transition-all duration-300">
                <SelectValue placeholder="Urutkan" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="name">Nama Barang</SelectItem>
                <SelectItem value="stock">Jumlah Stok</SelectItem>
                <SelectItem value="date">Tanggal Update</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Stock Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card
          className={`border-green-200 shadow-xl hover:shadow-2xl transition-all duration-500 transform hover:scale-105 hover:-translate-y-2 bg-gradient-to-br from-white to-green-50 ${animateCards ? "animate-fade-in-up animation-delay-400" : "opacity-0"}`}
        >
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Item</p>
                <p className="text-2xl font-bold text-green-600 animate-count-up">{filteredData.length}</p>
              </div>
              <Package className="h-8 w-8 text-green-600 animate-pulse" />
            </div>
          </CardContent>
        </Card>

        <Card
          className={`border-orange-200 shadow-xl hover:shadow-2xl transition-all duration-500 transform hover:scale-105 hover:-translate-y-2 bg-gradient-to-br from-white to-orange-50 ${animateCards ? "animate-fade-in-up animation-delay-500" : "opacity-0"}`}
        >
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Stok Rendah</p>
                <p className="text-2xl font-bold text-orange-600 animate-count-up">
                  {filteredData.filter((item) => item.stokAkhir <= 25).length}
                </p>
              </div>
              <AlertTriangle className="h-8 w-8 text-orange-600 animate-pulse" />
            </div>
          </CardContent>
        </Card>

        <Card
          className={`border-green-200 shadow-xl hover:shadow-2xl transition-all duration-500 transform hover:scale-105 hover:-translate-y-2 bg-gradient-to-br from-white to-green-50 ${animateCards ? "animate-fade-in-up animation-delay-600" : "opacity-0"}`}
        >
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Stok</p>
                <p className="text-2xl font-bold text-green-600 animate-count-up">
                  {filteredData.reduce((sum, item) => sum + item.stokAkhir, 0).toLocaleString("id-ID")}
                </p>
              </div>
              <Package className="h-8 w-8 text-green-600 animate-pulse" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Stock Table */}
      <Card
        className={`border-green-200 shadow-xl hover:shadow-2xl transition-all duration-500 bg-gradient-to-br from-white to-gray-50 ${animateCards ? "animate-fade-in-up animation-delay-800" : "opacity-0"}`}
      >
        <CardHeader>
          <CardTitle className="text-green-800 flex items-center">
            <Package className="h-5 w-5 mr-2 animate-pulse" />
            Daftar Stok Barang
          </CardTitle>
          <CardDescription>Menampilkan {filteredData.length} item barang dari data transaksi real-time</CardDescription>
        </CardHeader>
        <CardContent>
          {filteredData.length === 0 ? (
            <div className="text-center py-12 animate-fade-in">
              <Package className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-50 animate-pulse" />
              <h3 className="text-lg font-medium text-muted-foreground mb-2">Belum Ada Data Stok</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Mulai input data barang masuk dan keluar untuk melihat stok di sini
              </p>
            </div>
          ) : (
            <div className="rounded-md border border-green-200 overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow className="bg-gradient-to-r from-green-50 to-green-100">
                    <TableHead className="text-green-800 font-bold">Kode Barang</TableHead>
                    <TableHead className="text-green-800 font-bold">Nama Barang</TableHead>
                    <TableHead className="text-center text-green-800 font-bold">Stok Masuk</TableHead>
                    <TableHead className="text-center text-green-800 font-bold">Stok Keluar</TableHead>
                    <TableHead className="text-center text-green-800 font-bold">Stok Akhir</TableHead>
                    <TableHead className="text-center text-green-800 font-bold">Status</TableHead>
                    <TableHead className="text-green-800 font-bold">Loker</TableHead>
                    <TableHead className="text-green-800 font-bold">Batch</TableHead>
                    <TableHead className="text-green-800 font-bold">Update Terakhir</TableHead>
                    {(onEditStock || onDeleteStock) && (
                      <TableHead className="text-center text-green-800 font-bold">Actions</TableHead>
                    )}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredData.map((item, index) => {
                    const status = getStockStatus(item.stokAkhir)
                    return (
                      <TableRow
                        key={`${item.kodeBarang}-${index}`}
                        className={`hover:bg-gradient-to-r hover:from-green-50 hover:to-green-100 transition-all duration-300 transform hover:scale-[1.01] ${animateCards ? "animate-fade-in-up" : "opacity-0"}`}
                        style={{ animationDelay: `${800 + index * 50}ms` }}
                      >
                        <TableCell className="font-medium">{item.kodeBarang}</TableCell>
                        <TableCell>
                          <div>
                            <p className="font-medium">{item.namaBarang}</p>
                          </div>
                        </TableCell>
                        <TableCell className="text-center text-green-600 font-medium">
                          +{item.stokMasuk.toLocaleString("id-ID")}
                        </TableCell>
                        <TableCell className="text-center text-red-600 font-medium">
                          -{item.stokKeluar.toLocaleString("id-ID")}
                        </TableCell>
                        <TableCell className="text-center">
                          <span className={`font-bold ${item.stokAkhir <= 25 ? "text-orange-600" : "text-green-600"}`}>
                            {item.stokAkhir.toLocaleString("id-ID")}
                          </span>
                        </TableCell>
                        <TableCell className="text-center">
                          <Badge variant={status.variant} className="animate-pulse">
                            {status.label}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant="outline"
                            className="border-green-200 text-green-700 hover:bg-green-50 transition-colors duration-300"
                          >
                            {item.loker}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant="outline"
                            className="border-green-200 text-green-700 hover:bg-green-50 transition-colors duration-300"
                          >
                            {item.batch}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {new Date(item.tanggalUpdate).toLocaleDateString("id-ID")}
                        </TableCell>
                        {(onEditStock || onDeleteStock) && (
                          <TableCell className="text-center">
                            <div className="flex items-center justify-center gap-1">
                              {onEditStock && item.lastMasukData && (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => onEditStock("masuk", item.lastMasukData!)}
                                  className="text-blue-600 hover:text-blue-700 hover:bg-blue-50 transition-all duration-300 transform hover:scale-110 active:scale-95"
                                  title="Edit incoming data"
                                >
                                  <Edit className="h-4 w-4" />
                                </Button>
                              )}
                              {onEditStock && item.lastKeluarData && (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => onEditStock("keluar", item.lastKeluarData!)}
                                  className="text-blue-600 hover:text-blue-700 hover:bg-blue-50 transition-all duration-300 transform hover:scale-110 active:scale-95"
                                  title="Edit outgoing data"
                                >
                                  <Edit className="h-4 w-4" />
                                </Button>
                              )}
                              {onDeleteStock && item.lastMasukData && (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => onDeleteStock("masuk", item.lastMasukData!)}
                                  className="text-red-600 hover:text-red-700 hover:bg-red-50 transition-all duration-300 transform hover:scale-110 active:scale-95"
                                  title="Delete incoming data"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              )}
                              {onDeleteStock && item.lastKeluarData && (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => onDeleteStock("keluar", item.lastKeluarData!)}
                                  className="text-red-600 hover:text-red-700 hover:bg-red-50 transition-all duration-300 transform hover:scale-110 active:scale-95"
                                  title="Delete outgoing data"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              )}
                            </div>
                          </TableCell>
                        )}
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <style jsx>{`
        @keyframes fade-in-up {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        @keyframes count-up {
          from {
            opacity: 0;
            transform: scale(0.5);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }
        
        .animate-fade-in-up {
          animation: fade-in-up 0.6s ease-out forwards;
        }
        
        .animate-count-up {
          animation: count-up 0.8s ease-out forwards;
        }
        
        .animation-delay-200 {
          animation-delay: 200ms;
        }
        
        .animation-delay-400 {
          animation-delay: 400ms;
        }
        
        .animation-delay-500 {
          animation-delay: 500ms;
        }
        
        .animation-delay-600 {
          animation-delay: 600ms;
        }
        
        .animation-delay-800 {
          animation-delay: 800ms;
        }
        
        .animation-delay-2000 {
          animation-delay: 2s;
        }
      `}</style>
    </div>
  )
}
