import { useMemo } from 'react'
import { Fuel, Wrench, Cog, Truck, Bell, Clock } from 'lucide-react'
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  PieChart, Pie, Cell, Legend,
} from 'recharts'
import { useData } from '../context/DataContext'
import { Card, StatCard, Badge, EmptyState, Button, DueBadge } from '../components/UI'
import { getDueStatus, formatDueLabel } from '../lib/dueStatus'

const PIE_COLORS = ['#3B82F6', '#10B981', '#8B5CF6', '#F97316', '#EF4444']

export default function Dashboard() {
  const { units, fuelLogs, maintenanceLogs, sparepartLogs, unitsById, loadSampleData, sampleLoaded } = useData()

  const totalSolar = useMemo(
    () => fuelLogs.reduce((sum, r) => sum + (Number(r.jumlahLiter) || 0), 0),
    [fuelLogs]
  )

  const thisMonthKey = new Date().toISOString().slice(0, 7)
  const solarThisMonth = useMemo(
    () => fuelLogs.filter((r) => r.tanggal?.startsWith(thisMonthKey)).reduce((s, r) => s + (Number(r.jumlahLiter) || 0), 0),
    [fuelLogs, thisMonthKey]
  )

  const fuelByUnit = useMemo(() => {
    const map = {}
    fuelLogs.forEach((r) => {
      const unit = unitsById[r.unitId]
      const name = unit?.namaUnit || 'Tidak diketahui'
      map[name] = (map[name] || 0) + (Number(r.jumlahLiter) || 0)
    })
    return Object.entries(map)
      .map(([namaUnit, liter]) => ({ namaUnit, liter: Math.round(liter) }))
      .sort((a, b) => b.liter - a.liter)
      .slice(0, 8)
  }, [fuelLogs, unitsById])

  const unitsByJenis = useMemo(() => {
    const map = {}
    units.forEach((u) => { map[u.jenis] = (map[u.jenis] || 0) + 1 })
    return Object.entries(map).map(([jenis, jumlah]) => ({ jenis, jumlah }))
  }, [units])

  // ---------- Jatuh tempo / reminders (analogi ganti oli) ----------
  const reminders = useMemo(() => {
    const list = []
    fuelLogs.forEach((r) => {
      if (!r.tanggalBerikutnya) return
      const due = getDueStatus(r.tanggalBerikutnya)
      if (due.status === 'overdue' || due.status === 'soon') {
        const unit = unitsById[r.unitId]
        list.push({
          id: `fuel_${r.id}`, type: 'solar', icon: Fuel, tone: 'amber',
          title: `Isi solar — ${unit?.namaUnit || 'Unit tidak diketahui'}`,
          due, tanggalBerikutnya: r.tanggalBerikutnya,
        })
      }
    })
    sparepartLogs.forEach((r) => {
      if (!r.tanggalBerikutnya) return
      const due = getDueStatus(r.tanggalBerikutnya)
      if (due.status === 'overdue' || due.status === 'soon') {
        const unit = unitsById[r.unitId]
        list.push({
          id: `sp_${r.id}`, type: 'sparepart', icon: Cog, tone: 'violet',
          title: `Ganti ${r.namaSparepart} — ${unit?.namaUnit || 'Unit tidak diketahui'}`,
          due, tanggalBerikutnya: r.tanggalBerikutnya,
        })
      }
    })
    maintenanceLogs.forEach((r) => {
      if (!r.jadwalBerikutnya) return
      const due = getDueStatus(r.jadwalBerikutnya)
      if (due.status === 'overdue' || due.status === 'soon') {
        const unit = unitsById[r.unitId]
        list.push({
          id: `mnt_${r.id}`, type: 'maintenance', icon: Wrench, tone: 'teal',
          title: `${r.jenisMaintenance || 'Maintenance'} — ${unit?.namaUnit || 'Unit tidak diketahui'}`,
          due, tanggalBerikutnya: r.jadwalBerikutnya,
        })
      }
    })
    return list.sort((a, b) => a.due.days - b.due.days).slice(0, 8)
  }, [fuelLogs, sparepartLogs, maintenanceLogs, unitsById])

  const recentMaintenance = useMemo(
    () => [...maintenanceLogs].sort((a, b) => (b.tanggal || '').localeCompare(a.tanggal || '')).slice(0, 5),
    [maintenanceLogs]
  )

  const recentSparepart = useMemo(
    () => [...sparepartLogs].sort((a, b) => (b.tanggal || '').localeCompare(a.tanggal || '')).slice(0, 5),
    [sparepartLogs]
  )

  const isEmpty = units.length === 0 && fuelLogs.length === 0 && maintenanceLogs.length === 0 && sparepartLogs.length === 0

  if (isEmpty) {
    return (
      <div>
        <PageHeader />
        <EmptyState
          icon={Truck}
          title="Belum ada data"
          description="Mulai dengan menambahkan unit alat secara manual, atau muat data historis dari spreadsheet yang sudah kamu kirim sebelumnya."
          action={
            !sampleLoaded && (
              <Button onClick={loadSampleData}>Muat data dari spreadsheet</Button>
            )
          }
        />
      </div>
    )
  }

  return (
    <div>
      <PageHeader />

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard icon={Truck} label="Total Unit" value={units.length} sub="unit alat terdaftar" tone="brand" />
        <StatCard icon={Fuel} label="Solar Bulan Ini" value={`${solarThisMonth.toLocaleString('id-ID')} L`} sub={`total keseluruhan ${totalSolar.toLocaleString('id-ID')} L`} tone="amber" />
        <StatCard icon={Wrench} label="Maintenance" value={maintenanceLogs.length} sub="riwayat servis tercatat" tone="teal" />
        <StatCard icon={Cog} label="Sparepart Diganti" value={sparepartLogs.length} sub="transaksi tercatat" tone="violet" />
      </div>

      {reminders.length > 0 && (
        <Card className="mt-5 p-4 sm:p-5">
          <div className="mb-3 flex items-center gap-2">
            <div className="rounded-lg bg-amber-50 p-1.5 text-amber-600"><Bell size={15} /></div>
            <h3 className="font-display text-sm font-semibold text-base-900">Pengingat Jatuh Tempo</h3>
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {reminders.map((r) => (
              <div key={r.id} className="flex items-center justify-between gap-3 rounded-xl border border-base-200 px-3 py-2.5">
                <div className="flex min-w-0 items-center gap-2.5">
                  <div className="shrink-0 rounded-lg bg-base-100 p-1.5 text-base-800">
                    <r.icon size={14} />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-base-900">{r.title}</p>
                    <p className="flex items-center gap-1 text-xs text-base-800/45">
                      <Clock size={11} /> {r.tanggalBerikutnya}
                    </p>
                  </div>
                </div>
                <DueBadge status={r.due.status} label={formatDueLabel(r.due)} />
              </div>
            ))}
          </div>
        </Card>
      )}

      <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-5">
        <Card className="p-4 sm:p-5 lg:col-span-3">
          <h3 className="font-display text-sm font-semibold text-base-900">Konsumsi solar per unit (liter)</h3>
          <p className="mb-4 text-xs text-base-800/50">8 unit dengan pemakaian tertinggi</p>
          {fuelByUnit.length === 0 ? (
            <p className="py-10 text-center text-sm text-base-800/50">Belum ada data solar.</p>
          ) : (
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={fuelByUnit} layout="vertical" margin={{ left: 8, right: 16 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E7ECF2" horizontal={false} />
                  <XAxis type="number" tick={{ fontSize: 11, fill: '#8592a6' }} />
                  <YAxis type="category" dataKey="namaUnit" width={72} tick={{ fontSize: 11, fill: '#8592a6' }} />
                  <Tooltip formatter={(v) => [`${v.toLocaleString('id-ID')} L`, 'Solar']} contentStyle={{ fontSize: 12, borderRadius: 10, border: '1px solid #E7ECF2' }} />
                  <Bar dataKey="liter" fill="#3B82F6" radius={[0, 6, 6, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>

        <Card className="p-4 sm:p-5 lg:col-span-2">
          <h3 className="font-display text-sm font-semibold text-base-900">Unit berdasarkan jenis</h3>
          <p className="mb-4 text-xs text-base-800/50">distribusi armada</p>
          {unitsByJenis.length === 0 ? (
            <p className="py-10 text-center text-sm text-base-800/50">Belum ada unit terdaftar.</p>
          ) : (
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={unitsByJenis} dataKey="jumlah" nameKey="jenis" innerRadius={50} outerRadius={80} paddingAngle={3}>
                    {unitsByJenis.map((_, i) => (
                      <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ fontSize: 12, borderRadius: 10, border: '1px solid #E7ECF2' }} />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card className="p-4 sm:p-5">
          <h3 className="mb-3 font-display text-sm font-semibold text-base-900">Maintenance terbaru</h3>
          {recentMaintenance.length === 0 ? (
            <p className="py-6 text-center text-sm text-base-800/50">Belum ada riwayat maintenance.</p>
          ) : (
            <ul className="divide-y divide-base-200">
              {recentMaintenance.map((m) => {
                const unit = unitsById[m.unitId]
                return (
                  <li key={m.id} className="flex items-center justify-between gap-3 py-2.5">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-base-900">{m.deskripsi || m.jenisMaintenance}</p>
                      <p className="text-xs text-base-800/50">{unit?.namaUnit || '—'} · {m.tanggal || '-'}</p>
                    </div>
                    <Badge tone={m.status === 'selesai' ? 'teal' : 'amber'}>{m.status}</Badge>
                  </li>
                )
              })}
            </ul>
          )}
        </Card>

        <Card className="p-4 sm:p-5">
          <h3 className="mb-3 font-display text-sm font-semibold text-base-900">Sparepart terbaru diganti</h3>
          {recentSparepart.length === 0 ? (
            <p className="py-6 text-center text-sm text-base-800/50">Belum ada riwayat penggantian sparepart.</p>
          ) : (
            <ul className="divide-y divide-base-200">
              {recentSparepart.map((s) => {
                const unit = unitsById[s.unitId]
                return (
                  <li key={s.id} className="flex items-center justify-between gap-3 py-2.5">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-base-900">{s.namaSparepart}</p>
                      <p className="text-xs text-base-800/50">{unit?.namaUnit || '—'} · {s.tanggal || '-'}</p>
                    </div>
                    <span className="shrink-0 text-xs text-base-800/60">{s.jumlah} {s.satuan}</span>
                  </li>
                )
              })}
            </ul>
          )}
        </Card>
      </div>
    </div>
  )
}

function PageHeader() {
  return (
    <div className="mb-5">
      <h1 className="font-display text-xl font-semibold text-base-900 sm:text-2xl">Dashboard</h1>
      <p className="mt-1 text-sm text-base-800/60">Ringkasan penggunaan solar, maintenance, dan sparepart armada.</p>
    </div>
  )
}
