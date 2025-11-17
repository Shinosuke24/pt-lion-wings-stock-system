// Mock data for dashboard charts and statistics
export interface StockItem {
  id: string
  kodeBarang: string
  namaBarang: string
  stokMasuk: number
  stokKeluar: number
  stokAkhir: number
  loker: string
  batch: string
  tanggalUpdate: string
}

export interface ActivityData {
  tanggal: string
  barangMasuk: number
  barangKeluar: number
}

export const mockStockData: StockItem[] = []

export const mockActivityData: ActivityData[] = []

export function getStockSummary() {
  const totalStok = mockStockData.reduce((sum, item) => sum + item.stokAkhir, 0)
  const totalMasuk = mockStockData.reduce((sum, item) => sum + item.stokMasuk, 0)
  const totalKeluar = mockStockData.reduce((sum, item) => sum + item.stokKeluar, 0)
  const stokRendah = mockStockData.filter((item) => item.stokAkhir <= 25).length

  return {
    totalStok,
    totalMasuk,
    totalKeluar,
    stokRendah,
  }
}
