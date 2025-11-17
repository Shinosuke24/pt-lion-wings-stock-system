"use client"

import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from "recharts"
import { useMemo } from "react"
import type { FormHistory } from "@/lib/types"

interface StockChartProps {
  formHistory: FormHistory
}

export function StockChart({ formHistory }: StockChartProps) {
  const chartData = useMemo(() => {
    const dateMap = new Map<string, { barangMasuk: number; barangKeluar: number }>()

    // Process incoming goods by date
    formHistory.barangMasuk.forEach((item) => {
      const dateKey = new Date(item.tanggal).toLocaleDateString("id-ID", {
        month: "short",
        day: "numeric",
      })
      const existing = dateMap.get(dateKey) || { barangMasuk: 0, barangKeluar: 0 }
      dateMap.set(dateKey, {
        ...existing,
        barangMasuk: existing.barangMasuk + item.jumlahMasuk,
      })
    })

    // Process outgoing goods by date
    formHistory.barangKeluar.forEach((item) => {
      const dateKey = new Date(item.tanggal).toLocaleDateString("id-ID", {
        month: "short",
        day: "numeric",
      })
      const existing = dateMap.get(dateKey) || { barangMasuk: 0, barangKeluar: 0 }
      dateMap.set(dateKey, {
        ...existing,
        barangKeluar: existing.barangKeluar + item.jumlahKeluar,
      })
    })

    // Convert to array and sort by date
    const data = Array.from(dateMap.entries())
      .map(([tanggal, values]) => ({
        tanggal,
        ...values,
      }))
      .sort((a, b) => {
        // Simple date sorting - in real app you'd want more robust date parsing
        return a.tanggal.localeCompare(b.tanggal)
      })

    // If no data, show placeholder
    if (data.length === 0) {
      return [{ tanggal: "Jan", barangMasuk: 0, barangKeluar: 0 }]
    }

    return data
  }, [formHistory])

  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" className="stroke-gray-200" />
        <XAxis dataKey="tanggal" className="text-xs fill-gray-600" tick={{ fontSize: 12, fill: "#6b7280" }} />
        <YAxis className="text-xs fill-gray-600" tick={{ fontSize: 12, fill: "#6b7280" }} />
        <Tooltip
          contentStyle={{
            backgroundColor: "white",
            border: "1px solid #e5e7eb",
            borderRadius: "6px",
            color: "#374151",
            boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
          }}
        />
        <Legend />
        <Bar dataKey="barangMasuk" name="Barang Masuk" fill="#16a34a" radius={[2, 2, 0, 0]} />
        <Bar dataKey="barangKeluar" name="Barang Keluar" fill="#dc2626" radius={[2, 2, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  )
}
