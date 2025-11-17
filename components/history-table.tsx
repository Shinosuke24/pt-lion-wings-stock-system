"use client"

import { useState } from "react"
import { Search, Download, Calendar, TrendingUp, TrendingDown, Trash2, Edit } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import type { BarangMasuk, BarangKeluar, FormHistory } from "@/lib/types"

interface HistoryTableProps {
  formHistory: FormHistory
  onDeleteBarangMasuk: (id: string) => void
  onDeleteBarangKeluar: (id: string) => void
  onEditBarangMasuk?: (item: BarangMasuk) => void
  onEditBarangKeluar?: (item: BarangKeluar) => void
}

export function HistoryTable({
  formHistory,
  onDeleteBarangMasuk,
  onDeleteBarangKeluar,
  onEditBarangMasuk,
  onEditBarangKeluar,
}: HistoryTableProps) {
  const [searchTerm, setSearchTerm] = useState("")
  const [dateFilter, setDateFilter] = useState("all")

  const filterByDate = (items: (BarangMasuk | BarangKeluar)[]) => {
    const now = new Date()
    return items.filter((item) => {
      const itemDate = new Date(item.tanggal)
      switch (dateFilter) {
        case "today":
          return itemDate.toDateString() === now.toDateString()
        case "week":
          const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
          return itemDate >= weekAgo
        case "month":
          const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)
          return itemDate >= monthAgo
        default:
          return true
      }
    })
  }

  const filterBySearch = (items: (BarangMasuk | BarangKeluar)[]) => {
    const searchLower = searchTerm.toLowerCase();
    return items.filter(
      (item) =>
        item.namaBarang.toLowerCase().includes(searchLower) ||
        item.kodeBarang.toLowerCase().includes(searchLower) ||
        ('mesin' in item && item.mesin?.toLowerCase().includes(searchLower)) ||
        ('namaKaryawan' in item && item.namaKaryawan?.toLowerCase().includes(searchLower))
    )
  }

  const filteredMasuk = filterBySearch(filterByDate(formHistory.barangMasuk))
  const filteredKeluar = filterBySearch(filterByDate(formHistory.barangKeluar))

  const exportHistory = (type: "masuk" | "keluar") => {
    const data = type === "masuk" ? filteredMasuk : filteredKeluar

    let csvContent: string
    if (type === "masuk") {
      csvContent = [
        "Date,Item Code,Item Name,Quantity In,Locker,Batch",
        ...data.map(
          (item) =>
            `${item.tanggal},${item.kodeBarang},${item.namaBarang},${(item as BarangMasuk).jumlahMasuk},${item.loker},${item.batch}`,
        ),
      ].join("\n")
    } else {
      csvContent = [
        "Date,Item Code,Item Name,Quantity Out,Machine,Reason,GI Number,Locker,Batch,Employee Name",
        ...data.map((item) => {
          const keluar = item as BarangKeluar
          return `${item.tanggal},${item.kodeBarang},${item.namaBarang},${keluar.jumlahKeluar},${keluar.mesin},${keluar.alasan},${keluar.nomorGI},${item.loker},${item.batch},${keluar.namaKaryawan || ""}`
        }),
      ].join("\n")
    }

    const blob = new Blob([csvContent], { type: "text/csv" })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `history_${type}_${new Date().toISOString().split("T")[0]}.csv`
    a.click()
    window.URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-800">Transaction History</h2>
        <p className="text-gray-600">History of incoming and outgoing goods transactions</p>
      </div>

      {/* Filters */}
      <Card className="shadow-lg border-green-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-green-800">
            <Calendar className="h-5 w-5" />
            Filter & Search
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search item name or item code..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 border-green-200 focus:border-green-500"
                />
              </div>
            </div>

            <Select value={dateFilter} onValueChange={setDateFilter}>
              <SelectTrigger className="w-full sm:w-48 border-green-200">
                <SelectValue placeholder="Date Filter" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Dates</SelectItem>
                <SelectItem value="today">Today</SelectItem>
                <SelectItem value="week">Last 7 Days</SelectItem>
                <SelectItem value="month">Last 30 Days</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="masuk" className="space-y-4">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger
            value="masuk"
            className="flex items-center gap-2 data-[state=active]:bg-green-600 data-[state=active]:text-white"
          >
            <TrendingUp className="h-4 w-4" />
            Incoming Goods ({filteredMasuk.length})
          </TabsTrigger>
          <TabsTrigger
            value="keluar"
            className="flex items-center gap-2 data-[state=active]:bg-green-600 data-[state=active]:text-white"
          >
            <TrendingDown className="h-4 w-4" />
            Outgoing Goods ({filteredKeluar.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="masuk">
          <Card className="shadow-lg border-green-200">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-green-800">Incoming Goods History</CardTitle>
                <CardDescription className="text-gray-600">History of all goods entering the warehouse</CardDescription>
              </div>
              <Button
                onClick={() => exportHistory("masuk")}
                variant="outline"
                size="sm"
                className="border-green-600 text-green-600 hover:bg-green-50"
              >
                <Download className="h-4 w-4 mr-2" />
                Export
              </Button>
            </CardHeader>
            <CardContent>
              <div className="rounded-md border border-green-200">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-green-50">
                      <TableHead className="text-green-800">Date</TableHead>
                      <TableHead className="text-green-800">Item Code</TableHead>
                      <TableHead className="text-green-800">Item Name</TableHead>
                      <TableHead className="text-center text-green-800">Quantity In</TableHead>
                      <TableHead className="text-green-800">Locker</TableHead>
                      <TableHead className="text-green-800">Batch</TableHead>
                      <TableHead className="text-center text-green-800">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredMasuk.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                          No incoming goods data yet
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredMasuk.map((item) => (
                        <TableRow key={item.id} className="hover:bg-green-50/50">
                          <TableCell>{new Date(item.tanggal).toLocaleDateString("en-US")}</TableCell>
                          <TableCell className="font-medium">{item.kodeBarang}</TableCell>
                          <TableCell>{item.namaBarang}</TableCell>
                          <TableCell className="text-center">
                            <Badge variant="secondary" className="bg-green-100 text-green-800">
                              +{(item as BarangMasuk).jumlahMasuk.toLocaleString("en-US")}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline" className="border-green-200 text-green-700">
                              {item.loker}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline" className="border-green-200 text-green-700">
                              {item.batch}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-center">
                            <div className="flex items-center justify-center gap-1">
                              {onEditBarangMasuk && (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => onEditBarangMasuk(item as BarangMasuk)}
                                  className="text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                                  title="Edit item"
                                >
                                  <Edit className="h-4 w-4" />
                                </Button>
                              )}
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => item.id && onDeleteBarangMasuk(item.id)}
                                className="text-red-600 hover:text-red-700 hover:bg-red-50"
                                title="Delete item"
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="keluar">
          <Card className="shadow-lg border-green-200">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-green-800">Outgoing Goods History</CardTitle>
                <CardDescription className="text-gray-600">History of all goods leaving the warehouse</CardDescription>
              </div>
              <Button
                onClick={() => exportHistory("keluar")}
                variant="outline"
                size="sm"
                className="border-green-600 text-green-600 hover:bg-green-50"
              >
                <Download className="h-4 w-4 mr-2" />
                Export
              </Button>
            </CardHeader>
            <CardContent>
              <div className="rounded-md border border-green-200">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-green-50">
                      <TableHead className="text-green-800">Date</TableHead>
                      <TableHead className="text-green-800">Item Code</TableHead>
                      <TableHead className="text-green-800">Item Name</TableHead>
                      <TableHead className="text-center text-green-800">Quantity Out</TableHead>
                      <TableHead className="text-green-800">Machine</TableHead>
                      <TableHead className="text-green-800">GI Number</TableHead>
                      <TableHead className="text-green-800">Locker</TableHead>
                      <TableHead className="text-green-800">Batch</TableHead>
                      <TableHead className="text-green-800">Employee Name</TableHead>
                      <TableHead className="text-center text-green-800">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredKeluar.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={10} className="text-center py-8 text-muted-foreground">
                          No outgoing goods data yet
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredKeluar.map((item) => {
                        const keluar = item as BarangKeluar
                        return (
                          <TableRow key={item.id} className="hover:bg-green-50/50">
                            <TableCell>{new Date(item.tanggal).toLocaleDateString("en-US")}</TableCell>
                            <TableCell className="font-medium">{item.kodeBarang}</TableCell>
                            <TableCell>{item.namaBarang}</TableCell>
                            <TableCell className="text-center">
                              <Badge variant="secondary" className="bg-blue-100 text-blue-800">
                                -{keluar.jumlahKeluar.toLocaleString("en-US")}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <Badge variant="outline" className="border-green-200 text-green-700">
                                {keluar.mesin}
                              </Badge>
                            </TableCell>
                            <TableCell className="font-medium">{keluar.nomorGI}</TableCell>
                            <TableCell>
                              <Badge variant="outline" className="border-green-200 text-green-700">
                                {item.loker}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <Badge variant="outline" className="border-green-200 text-green-700">
                                {item.batch}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <Badge variant="secondary" className="bg-green-100 text-green-800">
                                {keluar.namaKaryawan || "N/A"}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-center">
                              <div className="flex items-center justify-center gap-1">
                                {onEditBarangKeluar && (
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => onEditBarangKeluar(keluar)}
                                    className="text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                                    title="Edit item"
                                  >
                                    <Edit className="h-4 w-4" />
                                  </Button>
                                )}
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => item.id && onDeleteBarangKeluar(item.id)}
                                  className="text-red-600 hover:text-red-700 hover:bg-red-50"
                                  title="Delete item"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        )
                      })
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
