"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import type { BarangMasuk, BarangKeluar } from "@/lib/types"

interface StockCrudModalProps {
  isOpen: boolean
  mode: "create" | "edit" | "delete"
  type: "masuk" | "keluar"
  data?: BarangMasuk | BarangKeluar
  onClose: () => void
  onSubmit: (data: BarangMasuk | BarangKeluar) => void
  onDelete: () => void
}

export function StockCrudModal({ isOpen, mode, type, data, onClose, onSubmit, onDelete }: StockCrudModalProps) {
  const [formData, setFormData] = useState<Partial<BarangMasuk | BarangKeluar>>({})

  useEffect(() => {
    if (data && (mode === "edit" || mode === "delete")) {
      setFormData(data)
    } else {
      setFormData({
        tanggal: new Date().toISOString().split("T")[0],
        kodeBarang: "",
        namaBarang: "",
        batch: "",
        loker: "",
        keterangan: "",
      })
    }
  }, [data, mode, isOpen])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    const baseData = {
      ...formData,
      id: data?.id || `${type}-${Date.now()}`,
      createdAt: data?.createdAt || new Date().toISOString(),
    }

    if (type === "masuk") {
      const masukData: BarangMasuk = {
        ...baseData,
        jumlahMasuk: Number(formData.jumlahMasuk || 0),
        supplier: (formData as BarangMasuk).supplier || "",
      } as BarangMasuk
      onSubmit(masukData)
    } else {
      const keluarData: BarangKeluar = {
        ...baseData,
        jumlahKeluar: Number(formData.jumlahKeluar || 0),
        namaKaryawan: (formData as BarangKeluar).namaKaryawan || "",
        tujuan: (formData as BarangKeluar).tujuan || "",
      } as BarangKeluar
      onSubmit(keluarData)
    }
  }

  const getTitle = () => {
    if (mode === "delete") return `Delete ${type === "masuk" ? "Incoming" : "Outgoing"} Item`
    if (mode === "edit") return `Edit ${type === "masuk" ? "Incoming" : "Outgoing"} Item`
    return `Create ${type === "masuk" ? "Incoming" : "Outgoing"} Item`
  }

  const getDescription = () => {
    if (mode === "delete") return "Are you sure you want to delete this item? This action cannot be undone."
    if (mode === "edit") return "Update the information for this item."
    return "Fill in the details to create a new item."
  }

  if (mode === "delete") {
    return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-red-600">{getTitle()}</DialogTitle>
            <DialogDescription>{getDescription()}</DialogDescription>
          </DialogHeader>
          <div className="p-4 bg-red-50 rounded-lg border border-red-200">
            <p className="font-medium text-red-800">{data?.namaBarang}</p>
            <p className="text-sm text-red-600">
              Code: {data?.kodeBarang} | Quantity:{" "}
              {type === "masuk" ? (data as BarangMasuk)?.jumlahMasuk : (data as BarangKeluar)?.jumlahKeluar}
            </p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={onDelete}>
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    )
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-green-800">{getTitle()}</DialogTitle>
          <DialogDescription>{getDescription()}</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="tanggal">Date</Label>
              <Input
                id="tanggal"
                type="date"
                value={formData.tanggal || ""}
                onChange={(e) => setFormData({ ...formData, tanggal: e.target.value })}
                required
                className="border-green-200 focus:border-green-500"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="kodeBarang">Item Code</Label>
              <Input
                id="kodeBarang"
                value={formData.kodeBarang || ""}
                onChange={(e) => setFormData({ ...formData, kodeBarang: e.target.value })}
                placeholder="e.g., BRG001"
                required
                className="border-green-200 focus:border-green-500"
              />
            </div>

            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="namaBarang">Item Name</Label>
              <Input
                id="namaBarang"
                value={formData.namaBarang || ""}
                onChange={(e) => setFormData({ ...formData, namaBarang: e.target.value })}
                placeholder="Enter item name"
                required
                className="border-green-200 focus:border-green-500"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="batch">Batch</Label>
              <Input
                id="batch"
                value={formData.batch || ""}
                onChange={(e) => setFormData({ ...formData, batch: e.target.value })}
                placeholder="e.g., BATCH001"
                required
                className="border-green-200 focus:border-green-500"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="loker">Locker</Label>
              <Select
                value={formData.loker || ""}
                onValueChange={(value) => setFormData({ ...formData, loker: value })}
              >
                <SelectTrigger className="border-green-200">
                  <SelectValue placeholder="Select locker" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="A1">A1</SelectItem>
                  <SelectItem value="A2">A2</SelectItem>
                  <SelectItem value="B1">B1</SelectItem>
                  <SelectItem value="B2">B2</SelectItem>
                  <SelectItem value="C1">C1</SelectItem>
                  <SelectItem value="C2">C2</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {type === "masuk" ? (
              <>
                <div className="space-y-2">
                  <Label htmlFor="jumlahMasuk">Incoming Quantity</Label>
                  <Input
                    id="jumlahMasuk"
                    type="number"
                    min="1"
                    value={formData.jumlahMasuk || ""}
                    onChange={(e) => setFormData({ ...formData, jumlahMasuk: Number(e.target.value) })}
                    placeholder="Enter quantity"
                    required
                    className="border-green-200 focus:border-green-500"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="supplier">Supplier</Label>
                  <Input
                    id="supplier"
                    value={(formData as BarangMasuk).supplier || ""}
                    onChange={(e) => setFormData({ ...formData, supplier: e.target.value })}
                    placeholder="Enter supplier name"
                    required
                    className="border-green-200 focus:border-green-500"
                  />
                </div>
              </>
            ) : (
              <>
                <div className="space-y-2">
                  <Label htmlFor="jumlahKeluar">Outgoing Quantity</Label>
                  <Input
                    id="jumlahKeluar"
                    type="number"
                    min="1"
                    value={formData.jumlahKeluar || ""}
                    onChange={(e) => setFormData({ ...formData, jumlahKeluar: Number(e.target.value) })}
                    placeholder="Enter quantity"
                    required
                    className="border-green-200 focus:border-green-500"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="namaKaryawan">Employee Name</Label>
                  <Input
                    id="namaKaryawan"
                    value={(formData as BarangKeluar).namaKaryawan || ""}
                    onChange={(e) => setFormData({ ...formData, namaKaryawan: e.target.value })}
                    placeholder="Enter employee name"
                    required
                    className="border-green-200 focus:border-green-500"
                  />
                </div>

                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="tujuan">Destination</Label>
                  <Input
                    id="tujuan"
                    value={(formData as BarangKeluar).tujuan || ""}
                    onChange={(e) => setFormData({ ...formData, tujuan: e.target.value })}
                    placeholder="Enter destination"
                    required
                    className="border-green-200 focus:border-green-500"
                  />
                </div>
              </>
            )}

            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="keterangan">Notes</Label>
              <Textarea
                id="keterangan"
                value={formData.keterangan || ""}
                onChange={(e) => setFormData({ ...formData, keterangan: e.target.value })}
                placeholder="Additional notes (optional)"
                className="border-green-200 focus:border-green-500"
                rows={3}
              />
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" className="bg-green-600 hover:bg-green-700">
              {mode === "edit" ? "Update" : "Create"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
