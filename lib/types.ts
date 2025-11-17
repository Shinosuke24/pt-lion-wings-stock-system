// Types for stock management forms
export interface BarangMasuk {
  id?: string
  tanggal: string
  kodeBarang: string
  namaBarang: string
  jumlahMasuk: number
  loker: string
  batch: string
  createdAt?: string
}

export interface BarangKeluar {
  id?: string
  tanggal: string
  kodeBarang: string
  namaBarang: string
  jumlahKeluar: number
  mesin: string
  alasan: string
  nomorGI: string
  loker: string
  batch: string
  namaKaryawan: string
  createdAt?: string
}

export interface FormHistory {
  barangMasuk: BarangMasuk[]
  barangKeluar: BarangKeluar[]
}
