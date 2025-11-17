"use client"

import { useState, useMemo, useEffect } from "react"
import {
  LogOut,
  BarChart3,
  Package,
  FileText,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  Plus,
  History,
  Download,
  Menu,
  X,
  Edit,
  Trash2,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { StockChart } from "@/components/stock-chart"
import { StockTable } from "@/components/stock-table"
import { HistoryTable } from "@/components/history-table"
import { ReportsDashboard } from "@/components/reports-dashboard"
import { FormBarangMasuk } from "@/components/form-barang-masuk"
import { FormBarangKeluar } from "@/components/form-barang-keluar"
import { StockCrudModal } from "@/components/stock-crud-modal"
import type { BarangMasuk, BarangKeluar, FormHistory } from "@/lib/types"

import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts"

interface DashboardProps {
  user: string | null
  onLogout: () => void
}

export function Dashboard({ user, onLogout }: DashboardProps) {
  const [activeTab, setActiveTab] = useState("dashboard")
  const [activeForm, setActiveForm] = useState<"list" | "masuk" | "keluar" | "history" | "reports">("list")
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [animateCards, setAnimateCards] = useState(false)
  const [formHistory, setFormHistory] = useState<FormHistory>(() => {
     if (typeof window !== "undefined") {
    const savedData = localStorage.getItem("lionwings_formHistory")
    if (savedData) return JSON.parse(savedData)
  }
  return {
    barangMasuk: [],
    barangKeluar: [],
  }
})
  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem("lionwings_formHistory", JSON.stringify(formHistory))
    }
  }, [formHistory])

const barangKeluarByMesin = useMemo(() => {
  const mesinMap = new Map<string, number>()

  formHistory.barangKeluar.forEach((item) => {
    const current = mesinMap.get(item.mesin) || 0
    mesinMap.set(item.mesin, current + item.jumlahKeluar)
  })

  return Array.from(mesinMap.entries()).map(([mesin, total]) => ({
    mesin,
    total,
  }))
}, [formHistory.barangKeluar])


  const [crudModal, setCrudModal] = useState<{
    isOpen: boolean
    mode: "create" | "edit" | "delete"
    type: "masuk" | "keluar"
    data?: BarangMasuk | BarangKeluar
  }>({
    isOpen: false,
    mode: "create",
    type: "masuk",
  })

  useEffect(() => {
    setAnimateCards(true)
  }, [])

  const handleTabChange = (tab: string) => {
    setIsLoading(true)
    setTimeout(() => {
      setActiveTab(tab)
      setActiveForm("list")
      setSidebarOpen(false)
      setIsLoading(false)
    }, 300)
  }

  const stockSummary = useMemo(() => {
    const totalMasuk = formHistory.barangMasuk.reduce((sum, item) => sum + item.jumlahMasuk, 0)
    const totalKeluar = formHistory.barangKeluar.reduce((sum, item) => sum + item.jumlahKeluar, 0)
    const totalStok = totalMasuk - totalKeluar

    // Calculate stock by item to find low stock items
    const stockByItem = new Map<string, number>()

    formHistory.barangMasuk.forEach((item) => {
      const current = stockByItem.get(item.kodeBarang) || 0
      stockByItem.set(item.kodeBarang, current + item.jumlahMasuk)
    })

    formHistory.barangKeluar.forEach((item) => {
      const current = stockByItem.get(item.kodeBarang) || 0
      stockByItem.set(item.kodeBarang, current - item.jumlahKeluar)
    })

    const lowStockItems = Array.from(stockByItem.values()).filter((stock) => stock <= 25).length

    return {
      totalStok,
      totalMasuk,
      totalKeluar,
      stokRendah: lowStockItems,
    }
  }, [formHistory])

  const recentActivity = useMemo(() => {
    const allTransactions = [
      ...formHistory.barangMasuk.map((item) => ({
        ...item,
        type: "incoming" as const,
        quantity: item.jumlahMasuk,
      })),
      ...formHistory.barangKeluar.map((item) => ({
        ...item,
        type: "outgoing" as const,
        quantity: item.jumlahKeluar,
      })),
    ].sort((a, b) => new Date(b.createdAt || b.tanggal).getTime() - new Date(a.createdAt || a.tanggal).getTime())

    return allTransactions.slice(0, 5)
  }, [formHistory])

  const stockAlerts = useMemo(() => {
    const stockByItem = new Map<string, { name: string; stock: number; loker: string }>()

    formHistory.barangMasuk.forEach((item) => {
      const current = stockByItem.get(item.kodeBarang)
      stockByItem.set(item.kodeBarang, {
        name: item.namaBarang,
        stock: (current?.stock || 0) + item.jumlahMasuk,
        loker: item.loker,
      })
    })

    formHistory.barangKeluar.forEach((item) => {
      const current = stockByItem.get(item.kodeBarang)
      if (current) {
        stockByItem.set(item.kodeBarang, {
          ...current,
          stock: current.stock - item.jumlahKeluar,
        })
      }
    })

    return Array.from(stockByItem.entries())
      .filter(([_, data]) => data.stock <= 25)
      .map(([code, data]) => ({ code, ...data }))
      .slice(0, 5)
  }, [formHistory])

  const handleBarangMasukSubmit = (data: BarangMasuk) => {
    setFormHistory((prev) => ({
      ...prev,
      barangMasuk: [data, ...prev.barangMasuk],
    }))
    alert("✅ Incoming goods data saved successfully!")
  }

  const handleBarangKeluarSubmit = (data: BarangKeluar) => {
    setFormHistory((prev) => ({
      ...prev,
      barangKeluar: [data, ...prev.barangKeluar],
    }))
    alert("✅ Outgoing goods data saved successfully!")
  }

  const handleDeleteBarangMasuk = (id: string) => {
    setFormHistory((prev) => ({
      ...prev,
      barangMasuk: prev.barangMasuk.filter((item) => item.id !== id),
    }))
    alert("✅ Incoming goods data deleted successfully!")
  }

  const handleDeleteBarangKeluar = (id: string) => {
    setFormHistory((prev) => ({
      ...prev,
      barangKeluar: prev.barangKeluar.filter((item) => item.id !== id),
    }))
    alert("✅ Outgoing goods data deleted successfully!")
  }

  const handleCreateStock = (type: "masuk" | "keluar") => {
    setCrudModal({
      isOpen: true,
      mode: "create",
      type,
    })
  }

  const handleEditStock = (type: "masuk" | "keluar", data: BarangMasuk | BarangKeluar) => {
    setCrudModal({
      isOpen: true,
      mode: "edit",
      type,
      data,
    })
  }

  const handleDeleteStock = (type: "masuk" | "keluar", data: BarangMasuk | BarangKeluar) => {
    setCrudModal({
      isOpen: true,
      mode: "delete",
      type,
      data,
    })
  }

  const handleCrudSubmit = (data: BarangMasuk | BarangKeluar) => {
    if (crudModal.mode === "create") {
      if (crudModal.type === "masuk") {
        handleBarangMasukSubmit(data as BarangMasuk)
      } else {
        handleBarangKeluarSubmit(data as BarangKeluar)
      }
    } else if (crudModal.mode === "edit") {
      // Update existing data
      if (crudModal.type === "masuk") {
        setFormHistory((prev) => ({
          ...prev,
          barangMasuk: prev.barangMasuk.map((item) => (item.id === data.id ? (data as BarangMasuk) : item)),
        }))
      } else {
        setFormHistory((prev) => ({
          ...prev,
          barangKeluar: prev.barangKeluar.map((item) => (item.id === data.id ? (data as BarangKeluar) : item)),
        }))
      }
      alert("✅ Data updated successfully!")
    }
    setCrudModal({ isOpen: false, mode: "create", type: "masuk" })
  }

  const handleCrudDelete = () => {
    if (crudModal.data) {
      if (crudModal.type === "masuk") {
        handleDeleteBarangMasuk(crudModal.data.id!)
      } else {
        handleDeleteBarangKeluar(crudModal.data.id!)
      }
    }
    setCrudModal({ isOpen: false, mode: "create", type: "masuk" })
  }
  
  return (
    
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-green-50 to-gray-100 relative overflow-hidden">
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-4 -left-4 w-72 h-72 bg-green-300 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-pulse"></div>
        <div className="absolute -bottom-8 -right-4 w-72 h-72 bg-blue-300 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-pulse animation-delay-2000"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-72 h-72 bg-yellow-300 rounded-full mix-blend-multiply filter blur-xl opacity-10 animate-pulse animation-delay-4000"></div>
      </div>

      

      {/* Background Image */}
      <div
        className="fixed inset-0 opacity-20 bg-cover bg-center bg-no-repeat pointer-events-none transition-opacity duration-1000"
        style={{
          backgroundImage: "url('/images/lion-family-bg.jpg')",
          backgroundSize: "400px 300px",
          backgroundPosition: "bottom right",
        }}
      />

      {isLoading && (
        <div className="fixed inset-0 bg-white/80 backdrop-blur-sm z-50 flex items-center justify-center">
          <div className="flex flex-col items-center space-y-4">
            <div className="w-12 h-12 border-4 border-green-200 border-t-green-600 rounded-full animate-spin"></div>
            <p className="text-green-600 font-medium animate-pulse">Loading...</p>
          </div>
        </div>
      )}

      {/* Header */}
      <header className="border-b bg-green-600 shadow-2xl relative z-10">
        <div className="flex h-16 items-center justify-between px-4 sm:px-6 bg-green-600">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center shadow-lg overflow-hidden transform hover:scale-110 transition-all duration-300 hover:shadow-xl hover:shadow-green-300/50">
                <img
                  src="/images/lion-japan-logo.jpg"
                  alt="LION JAPAN Logo"
                  className="w-full h-full object-contain p-1"
                />
              </div>
              <div className="hidden sm:block">
                <h1 className="text-lg sm:text-xl font-bold text-white">PT Lion Wings</h1>
                <p className="text-xs sm:text-sm text-white/90">Inventory Management System</p>
              </div>
            </div>

            <Button
              variant="ghost"
              size="sm"
              className="lg:hidden text-white hover:bg-green-700 hover:text-white transition-all duration-300 hover:scale-110 active:scale-95 hover:shadow-lg hover:shadow-green-400/30"
              onClick={() => setSidebarOpen(!sidebarOpen)}
            >
              {sidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
          </div>

          <div className="flex items-center space-x-2 sm:space-x-4">
            <span className="text-xs sm:text-sm text-white/90">
              Welcome, <span className="font-medium text-white">{user}</span>
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={onLogout}
              className="border-white/30 text-white hover:bg-white hover:text-green-600 bg-transparent transition-all duration-300 hover:scale-105 active:scale-95 shadow-lg hover:shadow-xl hover:shadow-green-400/30 relative overflow-hidden group"
            >
              <span className="absolute inset-0 w-0 bg-white transition-all duration-300 ease-out group-hover:w-full"></span>
              <LogOut className="h-4 w-4 sm:mr-2 relative z-10" />
              <span className="hidden sm:inline relative z-10">Logout</span>
            </Button>
          </div>
        </div>
      </header>

      <div className="flex relative z-10">
        {/* Sidebar */}
        <aside
          className={`
          ${sidebarOpen ? "translate-x-0" : "-translate-x-full"} 
          lg:translate-x-0 fixed lg:static inset-y-0 left-0 z-50 
          w-64 border-r bg-white min-h-[calc(100vh-4rem)] transition-all duration-300 ease-in-out
          lg:transition-none shadow-2xl lg:shadow-xl
        `}
        >
          {/* Mobile overlay */}
          {sidebarOpen && (
            <div
              className="fixed inset-0 bg-black/20 lg:hidden backdrop-blur-sm"
              onClick={() => setSidebarOpen(false)}
            />
          )}

          <nav className="relative p-4 space-y-2">
            <Button
              variant={activeTab === "dashboard" ? "default" : "ghost"}
              className={`w-full justify-start transition-all duration-300 transform hover:scale-105 active:scale-95 relative overflow-hidden group ${
                activeTab === "dashboard"
                  ? "bg-green-600 text-white hover:bg-green-700 shadow-lg shadow-green-500/30"
                  : "text-gray-700 hover:bg-green-50 hover:text-green-700 hover:shadow-md"
              }`}
              onClick={() => handleTabChange("dashboard")}
            >
              <BarChart3 className="h-4 w-4 mr-2" />
              <span>Dashboard</span>
            </Button>
            <Button
              variant={activeTab === "forms" ? "default" : "ghost"}
              className={`w-full justify-start transition-all duration-300 transform hover:scale-105 active:scale-95 relative overflow-hidden group ${
                activeTab === "forms"
                  ? "bg-green-600 text-white hover:bg-green-700 shadow-lg shadow-green-500/30"
                  : "text-gray-700 hover:bg-green-50 hover:text-green-700 hover:shadow-md"
              }`}
              onClick={() => handleTabChange("forms")}
            >
              <FileText className="h-4 w-4 mr-2" />
              <span>Form Input</span>
            </Button>
            <Button
              variant={activeTab === "stock" ? "default" : "ghost"}
              className={`w-full justify-start transition-all duration-300 transform hover:scale-105 active:scale-95 relative overflow-hidden group ${
                activeTab === "stock"
                  ? "bg-green-600 text-white hover:bg-green-700 shadow-lg shadow-green-500/30"
                  : "text-gray-700 hover:bg-green-50 hover:text-green-700 hover:shadow-md"
              }`}
              onClick={() => handleTabChange("stock")}
            >
              <Package className="h-4 w-4 mr-2" />
              <span>Stock Barang</span>
            </Button>
          </nav>
        </aside>
        

        {/* Main Content */}
        <main className="flex-1 p-4 sm:p-6 lg:ml-0">
          {activeTab === "dashboard" && (
            <div className="space-y-6">
              <div className="animate-fade-in-up">
                <h2 className="text-xl sm:text-2xl font-bold text-gray-800 drop-shadow-sm">Dashboard</h2>
                <p className="text-sm sm:text-base text-gray-600">Perbandingan barang masuk dan keluar (real-time)</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
                <Card
                  className={`shadow-xl border-l-4 border-l-green-500 hover:shadow-2xl transition-all duration-500 transform hover:scale-105 hover:-translate-y-2 bg-gradient-to-br from-white to-green-50 ${animateCards ? "animate-fade-in-up" : "opacity-0"}`}
                  style={{ animationDelay: "0ms" }}
                >
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium text-gray-600">Total Stock</CardTitle>
                    <Package className="h-4 w-4 text-green-600 animate-pulse" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-green-600 animate-count-up">
                      {stockSummary.totalStok.toLocaleString("en-US")}
                    </div>
                    <p className="text-xs text-gray-500 flex items-center">
                      <TrendingUp className="h-3 w-3 mr-1 text-green-500 animate-bounce" />
                      Item tersedia
                    </p>
                  </CardContent>
                </Card>

                <Card
                  className={`shadow-xl border-l-4 border-l-blue-500 hover:shadow-2xl transition-all duration-500 transform hover:scale-105 hover:-translate-y-2 bg-gradient-to-br from-white to-blue-50 ${animateCards ? "animate-fade-in-up" : "opacity-0"}`}
                  style={{ animationDelay: "100ms" }}
                >
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium text-gray-600">Barang Masuk</CardTitle>
                    <TrendingUp className="h-4 w-4 text-blue-600 animate-pulse" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-blue-600 animate-count-up">
                      {stockSummary.totalMasuk.toLocaleString("en-US")}
                    </div>
                    <p className="text-xs text-gray-500 flex items-center">
                      <TrendingUp className="h-3 w-3 mr-1 text-green-500 animate-bounce" />
                      Bulan ini
                    </p>
                  </CardContent>
                </Card>

                <Card
                  className={`shadow-xl border-l-4 border-l-red-500 hover:shadow-2xl transition-all duration-500 transform hover:scale-105 hover:-translate-y-2 bg-gradient-to-br from-white to-red-50 ${animateCards ? "animate-fade-in-up" : "opacity-0"}`}
                  style={{ animationDelay: "200ms" }}
                >
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium text-gray-600">Barang Keluar</CardTitle>
                    <TrendingDown className="h-4 w-4 text-red-600 animate-pulse" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-red-600 animate-count-up">
                      {stockSummary.totalKeluar.toLocaleString("en-US")}
                    </div>
                    <p className="text-xs text-gray-500 flex items-center">
                      <TrendingUp className="h-3 w-3 mr-1 text-green-500 animate-bounce" />
                      Bulan ini
                    </p>
                  </CardContent>
                </Card>

                <Card
                  className={`shadow-xl border-l-4 border-l-orange-500 hover:shadow-2xl transition-all duration-500 transform hover:scale-105 hover:-translate-y-2 bg-gradient-to-br from-white to-orange-50 ${animateCards ? "animate-fade-in-up" : "opacity-0"}`}
                  style={{ animationDelay: "300ms" }}
                >
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium text-gray-600">Stock Menipis</CardTitle>
                    <AlertTriangle className="h-4 w-4 text-orange-600 animate-pulse" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-orange-600 animate-count-up">{stockSummary.stokRendah}</div>
                    <p className="text-gray-600">Perlu restock</p>
                  </CardContent>
                </Card>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
                <Card
                  className={`shadow-xl hover:shadow-2xl transition-all duration-500 transform hover:scale-105 bg-gradient-to-br from-white to-gray-50 ${animateCards ? "animate-fade-in-left" : "opacity-0"}`}
                  style={{ animationDelay: "400ms" }}
                >
                  <CardHeader>
                    <CardTitle className="text-gray-800 flex items-center">
                      <BarChart3 className="h-5 w-5 mr-2 text-green-600" />
                      Transaksi Terkini
                    </CardTitle>
                    <CardDescription className="text-gray-600">
                      Perbandingan barang masuk dan keluar (real-time)
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <StockChart formHistory={formHistory} />
                  </CardContent>
                </Card>

                <Card
                  className={`shadow-xl hover:shadow-2xl transition-all duration-500 transform hover:scale-105 bg-gradient-to-br from-white to-gray-50 ${animateCards ? "animate-fade-in-right" : "opacity-0"}`}
                  style={{ animationDelay: "500ms" }}
                >
                  <CardHeader>
                    <CardTitle className="text-gray-800 flex items-center">
                      <Package className="h-5 w-5 mr-2 text-green-600" />
                      Distribusi Stock
                    </CardTitle>
                    <CardDescription className="text-gray-600">
                      Status stock berdasarkan level (real-time)
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-center h-64">
                      {stockSummary.totalStok === 0 ? (
                        <div className="text-center animate-fade-in">
                          <div className="w-32 h-32 mx-auto mb-4 rounded-full bg-gray-400 flex items-center justify-center shadow-lg animate-pulse">
                            <span className="text-gray-800 text-sm font-bold">100%</span>
                          </div>
                          <p className="text-gray-500">Tidak ada stock: 100%</p>
                        </div>
                      ) : (
                        <div className="text-center animate-fade-in">
                          <div className="w-32 h-32 mx-auto mb-4 rounded-full bg-green-500 flex items-center justify-center shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-110">
                            <span className="text-white text-sm font-bold drop-shadow-lg">
                              {Math.round(
                                (stockSummary.totalStok / (stockSummary.totalStok + stockSummary.stokRendah)) * 100,
                              )}
                              %
                            </span>
                          </div>
                          <p className="text-gray-600">Stock tersedia: {stockSummary.totalStok} items</p>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </div>
       <Card
  className={`shadow-xl hover:shadow-2xl transition-all duration-500 transform hover:scale-105 bg-gradient-to-br from-white to-gray-50 ${
    animateCards ? "animate-fade-in-up" : "opacity-0"
  }`}
  style={{ animationDelay: "600ms" }}
>
  <CardHeader>
    <CardTitle className="text-gray-800 flex items-center">
      <BarChart3 className="h-5 w-5 mr-2 text-green-600" />
      Barang Keluar per Mesin
    </CardTitle>
    <CardDescription className="text-gray-600">
      Distribusi barang keluar berdasarkan nomor mesin
    </CardDescription>
  </CardHeader>
  <CardContent>
    <div className="h-[300px]">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={barangKeluarByMesin}>
          <XAxis dataKey="mesin" stroke="#888888" fontSize={12} />
          <YAxis stroke="#888888" fontSize={12} />
          <Tooltip />
          <Bar
            dataKey="total"
            fill="#16a34a"
            radius={[6, 6, 0, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  </CardContent>
</Card>
            </div>
          )}
          

          {activeTab === "forms" && (
            <>
              {activeForm === "list" && (
                <div className="space-y-6">
                  <div className="flex justify-between items-center animate-fade-in-up">
                    <div>
                      <h2 className="text-xl sm:text-2xl font-bold text-gray-800 drop-shadow-sm">Forms & Reports</h2>
                      <p className="text-sm sm:text-base text-gray-600">
                        Input and manage incoming/outgoing goods data
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        onClick={() => handleCreateStock("masuk")}
                        className="bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 transition-all duration-300 transform hover:scale-105 active:scale-95 shadow-lg hover:shadow-xl hover:shadow-green-500/50 relative overflow-hidden group"
                      >
                        <span className="absolute inset-0 w-0 bg-green-800 transition-all duration-300 ease-out group-hover:w-full opacity-20"></span>
                        <Plus className="h-4 w-4 mr-2 relative z-10" />
                        <span className="relative z-10">Quick Add Incoming</span>
                      </Button>
                      <Button
                        onClick={() => handleCreateStock("keluar")}
                        variant="outline"
                        className="border-green-600 text-green-600 hover:bg-green-50 transition-all duration-300 transform hover:scale-105 active:scale-95 shadow-md hover:shadow-lg hover:shadow-green-500/30 relative overflow-hidden group"
                      >
                        <span className="absolute inset-0 w-0 bg-green-100 transition-all duration-300 ease-out group-hover:w-full"></span>
                        <Plus className="h-4 w-4 mr-2 relative z-10" />
                        <span className="relative z-10">Quick Add Outgoing</span>
                      </Button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
                    <Card
                      className={`shadow-xl border-l-4 border-l-green-500 hover:shadow-2xl transition-all duration-500 transform hover:scale-105 hover:-translate-y-2 bg-gradient-to-br from-white to-green-50 ${animateCards ? "animate-fade-in-up" : "opacity-0"}`}
                      style={{ animationDelay: "0ms" }}
                    >
                      <CardHeader>
                        <CardTitle className="text-gray-800">Incoming Goods Form</CardTitle>
                        <CardDescription className="text-gray-600">
                          Input data for goods entering the warehouse
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <Button
                          className="w-full transition-all duration-300 transform hover:scale-105 active:scale-95 shadow-md hover:shadow-lg bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800"
                          onClick={() => setActiveForm("masuk")}
                        >
                          <Plus className="h-4 w-4 mr-2" />
                          Open Incoming Form
                        </Button>
                      </CardContent>
                    </Card>

                    <Card className="shadow-lg border-l-4 border-l-blue-500">
                      <CardHeader>
                        <CardTitle className="text-gray-800">Outgoing Goods Form</CardTitle>
                        <CardDescription className="text-gray-600">
                          Input data for goods leaving the warehouse
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <Button
                          className="w-full transition-all duration-200 transform hover:scale-105 active:scale-95 shadow-md hover:shadow-lg"
                          onClick={() => setActiveForm("keluar")}
                        >
                          <Plus className="h-4 w-4 mr-2" />
                          Open Outgoing Form
                        </Button>
                      </CardContent>
                    </Card>

                    <Card className="shadow-lg border-l-4 border-l-red-500">
                      <CardHeader>
                        <CardTitle className="text-gray-800">Transaction History</CardTitle>
                        <CardDescription className="text-gray-600">View history of all transactions</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <Button
                          variant="outline"
                          className="w-full bg-transparent transition-all duration-200 transform hover:scale-105 active:scale-95 shadow-md hover:shadow-lg"
                          onClick={() => setActiveForm("history")}
                        >
                          <History className="h-4 w-4 mr-2" />
                          View History
                        </Button>
                      </CardContent>
                    </Card>

                    <Card className="shadow-lg border-l-4 border-l-orange-500">
                      <CardHeader>
                        <CardTitle className="text-gray-800">Reports & Export</CardTitle>
                        <CardDescription className="text-gray-600">Generate comprehensive reports</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <Button
                          variant="secondary"
                          className="w-full transition-all duration-200 transform hover:scale-105 active:scale-95 shadow-md hover:shadow-lg"
                          onClick={() => setActiveForm("reports")}
                        >
                          <Download className="h-4 w-4 mr-2" />
                          Create Report
                        </Button>
                      </CardContent>
                    </Card>
                  </div>

                  {(formHistory.barangMasuk.length > 0 || formHistory.barangKeluar.length > 0) && (
                    <Card className="shadow-lg">
                      <CardHeader>
                        <CardTitle className="text-gray-800">Recent Entries</CardTitle>
                        <CardDescription className="text-gray-600">
                          Recently entered data with edit/delete options
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        {formHistory.barangMasuk.slice(0, 3).map((item) => (
                          <div
                            key={item.id}
                            className="flex items-center justify-between p-3 bg-green-50 rounded-lg border border-green-200"
                          >
                            <div className="flex-1">
                              <p className="font-medium text-green-800">Incoming: {item.namaBarang}</p>
                              <p className="text-sm text-green-600">
                                {item.jumlahMasuk} units - {item.kodeBarang} - Locker {item.loker}
                              </p>
                            </div>
                            <div className="flex items-center space-x-2">
                              <span className="text-xs text-green-600">
                                {new Date(item.tanggal).toLocaleDateString("en-US")}
                              </span>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleEditStock("masuk", item)}
                                className="text-blue-600 hover:text-blue-700 hover:bg-blue-50 transition-all duration-200 transform hover:scale-110 active:scale-95"
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleDeleteStock("masuk", item)}
                                className="text-red-600 hover:text-red-700 hover:bg-red-50 transition-all duration-200 transform hover:scale-110 active:scale-95"
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                        ))}

                        {formHistory.barangKeluar.slice(0, 3).map((item) => (
                          <div
                            key={item.id}
                            className="flex items-center justify-between p-3 bg-blue-50 rounded-lg border border-blue-200"
                          >
                            <div className="flex-1">
                              <p className="font-medium text-blue-800">Outgoing: {item.namaBarang}</p>
                              <p className="text-sm text-blue-600">
                                {item.jumlahKeluar} units - {item.kodeBarang} - Employee: {item.namaKaryawan}
                              </p>
                            </div>
                            <div className="flex items-center space-x-2">
                              <span className="text-xs text-blue-600">
                                {new Date(item.tanggal).toLocaleDateString("en-US")}
                              </span>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleEditStock("keluar", item)}
                                className="text-blue-600 hover:text-blue-700 hover:bg-blue-50 transition-all duration-200 transform hover:scale-110 active:scale-95"
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleDeleteStock("keluar", item)}
                                className="text-red-600 hover:text-red-700 hover:bg-red-50 transition-all duration-200 transform hover:scale-110 active:scale-95"
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                        ))}
                      </CardContent>
                    </Card>
                  )}
                </div>
              )}

              {activeForm === "masuk" && (
                <FormBarangMasuk onBack={() => setActiveForm("list")} onSubmit={handleBarangMasukSubmit} />
              )}

              {activeForm === "keluar" && (
                <FormBarangKeluar onBack={() => setActiveForm("list")} onSubmit={handleBarangKeluarSubmit} />
              )}

              {activeForm === "history" && (
                <div className="space-y-4">
                  <Button
                    variant="outline"
                    onClick={() => setActiveForm("list")}
                    className="transition-all duration-200 transform hover:scale-105 active:scale-95 shadow-md hover:shadow-lg"
                  >
                    ← Back to Forms & Reports
                  </Button>
                  <HistoryTable
                    formHistory={formHistory}
                    onDeleteBarangMasuk={handleDeleteBarangMasuk}
                    onDeleteBarangKeluar={handleDeleteBarangKeluar}
                    onEditBarangMasuk={(item) => handleEditStock("masuk", item)}
                    onEditBarangKeluar={(item) => handleEditStock("keluar", item)}
                  />
                </div>
              )}

              {activeForm === "reports" && (
                <div className="space-y-4">
                  <Button
                    variant="outline"
                    onClick={() => setActiveForm("list")}
                    className="transition-all duration-200 transform hover:scale-105 active:scale-95 shadow-md hover:shadow-lg"
                  >
                    ← Back to Forms & Reports
                  </Button>
                  <ReportsDashboard formHistory={formHistory} />
                </div>
              )}
            </>
          )}

          {activeTab === "stock" && (
            <div className="animate-fade-in-up">
              <StockTable formHistory={formHistory} onEditStock={handleEditStock} onDeleteStock={handleDeleteStock} />
            </div>
          )}
        </main>
      </div>

      <StockCrudModal
        isOpen={crudModal.isOpen}
        mode={crudModal.mode}
        type={crudModal.type}
        data={crudModal.data}
        onClose={() => setCrudModal({ isOpen: false, mode: "create", type: "masuk" })}
        onSubmit={handleCrudSubmit}
        onDelete={handleCrudDelete}
      />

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
        
        @keyframes fade-in-left {
          from {
            opacity: 0;
            transform: translateX(-30px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }
        
        @keyframes fade-in-right {
          from {
            opacity: 0;
            transform: translateX(30px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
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
        
        .animate-fade-in-left {
          animation: fade-in-left 0.6s ease-out forwards;
        }
        
        .animate-fade-in-right {
          animation: fade-in-right 0.6s ease-out forwards;
        }
        
        .animate-count-up {
          animation: count-up 0.8s ease-out forwards;
        }
        
        .animation-delay-2000 {
          animation-delay: 2s;
        }
        
        .animation-delay-4000 {
          animation-delay: 4s;
        }
      `}</style>
    </div>
  )
}
