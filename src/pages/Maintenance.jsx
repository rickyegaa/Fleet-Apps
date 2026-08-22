import { useMemo, useState } from 'react'
import { Plus, Search, Pencil, Trash2, Wrench } from 'lucide-react'
import { useData } from '../context/DataContext'
import { Card, Button, Input, Select, Label, Badge, EmptyState, Modal, DueBadge } from '../components/UI'
import { getDueStatus, formatDueLabel } from '../lib/dueStatus'
import { confirmDelete, successToast } from '../lib/alert'

const emptyForm = {
  unitId: '', tanggal: new Date().toISOString().slice(0, 10), jenisMaintenance: 'Servis Rutin',
  deskripsi: '', biaya: '', status: 'selesai', jadwalBerikutnya: '',
}

export default function Maintenance() {
  const { units, maintenanceLogs, addMaintenanceLog, updateMaintenanceLog, deleteMaintenanceLog, unitsById } = useData()
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('semua')
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(emptyForm)

  const filtered = useMemo(() => {
    return maintenanceLogs
      .filter((r) => {
        const unit = unitsById[r.unitId]
        const matchesQuery = `${unit?.namaUnit || ''} ${r.deskripsi || ''} ${r.jenisMaintenance || ''}`.toLowerCase().includes(query.toLowerCase())
        const matchesStatus = statusFilter === 'semua' || r.status === statusFilter
        return matchesQuery && matchesStatus
      })
      .sort((a, b) => (b.tanggal || '').localeCompare(a.tanggal || ''))
  }, [maintenanceLogs, query, statusFilter, unitsById])

  const openAdd = () => { setEditing(null); setForm(emptyForm); setModalOpen(true) }
  const openEdit = (r) => { setEditing(r); setForm(r); setModalOpen(true) }

  const submit = async (e) => {
    e.preventDefault()
    if (!form.unitId || !form.deskripsi) return
    const payload = { ...form, biaya: form.biaya ? Number(form.biaya) : null }
    if (editing) updateMaintenanceLog(editing.id, payload)
    else addMaintenanceLog(payload)
    setModalOpen(false)
    await successToast(editing ? 'Maintenance diperbarui' : 'Maintenance tercatat')
  }

  const onDelete = async (r) => {
    const ok = await confirmDelete(`Catatan maintenance "${r.deskripsi}"`)
    if (!ok) return
    deleteMaintenanceLog(r.id)
    await successToast('Catatan maintenance dihapus')
  }

  return (
    <div>
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-xl font-semibold text-base-900 sm:text-2xl">Maintenance</h1>
          <p className="mt-1 text-sm text-base-800/60">Jadwal dan riwayat perawatan/perbaikan unit alat, lengkap dengan pengingat jadwal berikutnya.</p>
        </div>
        <Button onClick={openAdd} disabled={units.length === 0}><Plus size={16} /> Catat Maintenance</Button>
      </div>

      {units.length === 0 ? (
        <EmptyState icon={Wrench} title="Belum ada unit alat" description="Tambahkan unit alat terlebih dahulu di menu Unit Alat." />
      ) : (
        <>
          <div className="mb-4 flex flex-col gap-2.5 sm:flex-row">
            <div className="relative flex-1">
              <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-base-800/40" />
              <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Cari unit atau deskripsi..." className="pl-9" />
            </div>
            <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="sm:w-48">
              <option value="semua">Semua status</option>
              <option value="selesai">Selesai</option>
              <option value="dijadwalkan">Dijadwalkan</option>
              <option value="dalam proses">Dalam Proses</option>
            </Select>
          </div>

          {filtered.length === 0 ? (
            <EmptyState icon={Wrench} title="Belum ada catatan" description="Belum ada catatan maintenance yang cocok dengan filter." action={<Button onClick={openAdd}><Plus size={16} /> Catat Maintenance</Button>} />
          ) : (
            <Card className="overflow-x-auto">
              <table className="w-full min-w-[820px] text-sm">
                <thead>
                  <tr className="border-b border-base-200 text-left text-xs uppercase text-base-800/50">
                    <th className="px-4 py-3 font-medium">Tanggal</th>
                    <th className="px-4 py-3 font-medium">Unit</th>
                    <th className="px-4 py-3 font-medium">Jenis</th>
                    <th className="px-4 py-3 font-medium">Deskripsi</th>
                    <th className="px-4 py-3 font-medium">Jadwal Berikutnya</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-4 py-3 font-medium text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-base-200">
                  {filtered.map((r) => {
                    const unit = unitsById[r.unitId]
                    const due = r.jadwalBerikutnya ? getDueStatus(r.jadwalBerikutnya) : null
                    return (
                      <tr key={r.id} className="hover:bg-base-50">
                        <td className="px-4 py-3 text-base-800/70">{r.tanggal || '—'}</td>
                        <td className="px-4 py-3 font-medium text-base-900">{unit?.namaUnit || 'Tidak diketahui'}</td>
                        <td className="px-4 py-3 text-base-800/70">{r.jenisMaintenance}</td>
                        <td className="px-4 py-3 max-w-[220px] truncate text-base-800/70" title={r.deskripsi}>{r.deskripsi}</td>
                        <td className="px-4 py-3">
                          {due ? (
                            <div className="flex flex-col gap-0.5">
                              <span className="text-xs text-base-800/50">{r.jadwalBerikutnya}</span>
                              <DueBadge status={due.status} label={formatDueLabel(due)} />
                            </div>
                          ) : <span className="text-base-800/30">—</span>}
                        </td>
                        <td className="px-4 py-3">
                          <Badge tone={r.status === 'selesai' ? 'teal' : r.status === 'dalam proses' ? 'amber' : 'danger'}>{r.status}</Badge>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex justify-end gap-1">
                            <button onClick={() => openEdit(r)} className="rounded-md p-1.5 text-base-800/60 hover:bg-base-100 hover:text-base-900" aria-label="Ubah"><Pencil size={15} /></button>
                            <button onClick={() => onDelete(r)} className="rounded-md p-1.5 text-base-800/60 hover:bg-danger-50 hover:text-danger-600" aria-label="Hapus"><Trash2 size={15} /></button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </Card>
          )}
        </>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Ubah Maintenance' : 'Catat Maintenance'} wide>
        <form onSubmit={submit} className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          <div>
            <Label>Unit</Label>
            <Select value={form.unitId} onChange={(e) => setForm({ ...form, unitId: e.target.value })} required>
              <option value="">Pilih unit</option>
              {units.map((u) => <option key={u.id} value={u.id}>{u.namaUnit}</option>)}
            </Select>
          </div>
          <div>
            <Label>Tanggal</Label>
            <Input type="date" value={form.tanggal} onChange={(e) => setForm({ ...form, tanggal: e.target.value })} required />
          </div>
          <div>
            <Label>Jenis maintenance</Label>
            <Select value={form.jenisMaintenance} onChange={(e) => setForm({ ...form, jenisMaintenance: e.target.value })}>
              <option>Servis Rutin</option>
              <option>Ganti Oli</option>
              <option>Perbaikan</option>
              <option>Overhaul</option>
              <option>Inspeksi</option>
              <option>Lainnya</option>
            </Select>
          </div>
          <div>
            <Label>Biaya (opsional)</Label>
            <Input type="number" min="0" value={form.biaya || ''} onChange={(e) => setForm({ ...form, biaya: e.target.value })} placeholder="Rp" />
          </div>
          <div className="sm:col-span-2">
            <Label>Deskripsi pekerjaan</Label>
            <Input value={form.deskripsi} onChange={(e) => setForm({ ...form, deskripsi: e.target.value })} placeholder="cth. Ganti oli mesin & filter" required />
          </div>
          <div>
            <Label>Jadwal berikutnya (opsional)</Label>
            <Input type="date" value={form.jadwalBerikutnya || ''} onChange={(e) => setForm({ ...form, jadwalBerikutnya: e.target.value })} />
            <p className="mt-1 text-xs text-base-800/45">Isi tanggal ini untuk dapat pengingat otomatis di Dashboard.</p>
          </div>
          <div>
            <Label>Status</Label>
            <Select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
              <option value="selesai">Selesai</option>
              <option value="dalam proses">Dalam Proses</option>
              <option value="dijadwalkan">Dijadwalkan</option>
            </Select>
          </div>
          <div className="sm:col-span-2 mt-1 flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>Batal</Button>
            <Button type="submit">{editing ? 'Simpan Perubahan' : 'Simpan'}</Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
