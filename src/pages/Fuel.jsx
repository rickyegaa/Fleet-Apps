import { useMemo, useState } from 'react'
import { Plus, Search, Pencil, Trash2, Fuel as FuelIcon } from 'lucide-react'
import { useData } from '../context/DataContext'
import { Card, Button, Input, Select, Label, EmptyState, Modal, KodeChip, DueBadge } from '../components/UI'
import { addDays, getDueStatus, formatDueLabel } from '../lib/dueStatus'
import { confirmDelete, successToast } from '../lib/alert'

const emptyForm = { unitId: '', tanggal: new Date().toISOString().slice(0, 10), jumlahLiter: '', intervalHari: '', noDokumen: '', catatan: '' }

export default function Fuel() {
  const { units, fuelLogs, addFuelLog, updateFuelLog, deleteFuelLog, unitsById } = useData()
  const [query, setQuery] = useState('')
  const [unitFilter, setUnitFilter] = useState('semua')
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(emptyForm)

  const filtered = useMemo(() => {
    return fuelLogs
      .filter((r) => {
        const unit = unitsById[r.unitId]
        const matchesQuery = `${unit?.namaUnit || ''} ${r.noDokumen || ''}`.toLowerCase().includes(query.toLowerCase())
        const matchesUnit = unitFilter === 'semua' || r.unitId === unitFilter
        return matchesQuery && matchesUnit
      })
      .sort((a, b) => (b.tanggal || '').localeCompare(a.tanggal || ''))
  }, [fuelLogs, query, unitFilter, unitsById])

  const totalLiter = useMemo(() => filtered.reduce((s, r) => s + (Number(r.jumlahLiter) || 0), 0), [filtered])

  const openAdd = () => { setEditing(null); setForm(emptyForm); setModalOpen(true) }
  const openEdit = (r) => { setEditing(r); setForm({ ...emptyForm, ...r, intervalHari: r.intervalHari || '' }); setModalOpen(true) }

  const submit = async (e) => {
    e.preventDefault()
    if (!form.unitId || !form.jumlahLiter) return
    const tanggalBerikutnya = form.intervalHari ? addDays(form.tanggal, form.intervalHari) : ''
    const payload = {
      ...form,
      jumlahLiter: Number(form.jumlahLiter),
      intervalHari: form.intervalHari ? Number(form.intervalHari) : null,
      tanggalBerikutnya,
    }
    if (editing) updateFuelLog(editing.id, payload)
    else addFuelLog(payload)
    setModalOpen(false)
    await successToast(editing ? 'Catatan solar diperbarui' : 'Pengisian solar tercatat')
  }

  const onDelete = async (r) => {
    const unit = unitsById[r.unitId]
    const ok = await confirmDelete(`Catatan solar ${unit?.namaUnit || ''} (${r.tanggal})`)
    if (!ok) return
    deleteFuelLog(r.id)
    await successToast('Catatan solar dihapus')
  }

  return (
    <div>
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-xl font-semibold text-base-900 sm:text-2xl">Solar / BBM</h1>
          <p className="mt-1 text-sm text-base-800/60">Catatan pengisian solar per unit alat, lengkap dengan pengingat isi ulang berikutnya.</p>
        </div>
        <Button onClick={openAdd} disabled={units.length === 0}><Plus size={16} /> Catat Pengisian</Button>
      </div>

      {units.length === 0 ? (
        <EmptyState icon={FuelIcon} title="Belum ada unit alat" description="Tambahkan unit alat terlebih dahulu di menu Unit Alat sebelum mencatat pengisian solar." />
      ) : (
        <>
          <div className="mb-4 flex flex-col gap-2.5 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-base-800/40" />
              <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Cari unit atau no. dokumen..." className="pl-9" />
            </div>
            <Select value={unitFilter} onChange={(e) => setUnitFilter(e.target.value)} className="sm:w-56">
              <option value="semua">Semua unit</option>
              {units.map((u) => <option key={u.id} value={u.id}>{u.namaUnit}</option>)}
            </Select>
            <div className="whitespace-nowrap rounded-xl bg-amber-50 px-3 py-2 text-xs font-medium text-amber-600 text-center sm:text-left">
              Total: {totalLiter.toLocaleString('id-ID')} L
            </div>
          </div>

          {filtered.length === 0 ? (
            <EmptyState icon={FuelIcon} title="Belum ada catatan" description="Belum ada catatan pengisian solar yang cocok dengan filter." action={<Button onClick={openAdd}><Plus size={16} /> Catat Pengisian</Button>} />
          ) : (
            <Card className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-sm">
                <thead>
                  <tr className="border-b border-base-200 text-left text-xs uppercase text-base-800/50">
                    <th className="px-4 py-3 font-medium">Tanggal</th>
                    <th className="px-4 py-3 font-medium">Unit</th>
                    <th className="px-4 py-3 font-medium">Jumlah</th>
                    <th className="px-4 py-3 font-medium">Isi Berikutnya</th>
                    <th className="px-4 py-3 font-medium">No. Dokumen</th>
                    <th className="px-4 py-3 font-medium text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-base-200">
                  {filtered.map((r) => {
                    const unit = unitsById[r.unitId]
                    const due = r.tanggalBerikutnya ? getDueStatus(r.tanggalBerikutnya) : null
                    return (
                      <tr key={r.id} className="hover:bg-base-50">
                        <td className="px-4 py-3 text-base-800/70">{r.tanggal || '—'}</td>
                        <td className="px-4 py-3 font-medium text-base-900">{unit?.namaUnit || 'Tidak diketahui'}</td>
                        <td className="px-4 py-3 text-base-900">{Number(r.jumlahLiter).toLocaleString('id-ID')} L</td>
                        <td className="px-4 py-3">
                          {due ? (
                            <div className="flex flex-col gap-0.5">
                              <span className="text-xs text-base-800/50">{r.tanggalBerikutnya}</span>
                              <DueBadge status={due.status} label={formatDueLabel(due)} />
                            </div>
                          ) : <span className="text-base-800/30">—</span>}
                        </td>
                        <td className="px-4 py-3"><KodeChip>{r.noDokumen || '—'}</KodeChip></td>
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

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Ubah Catatan Solar' : 'Catat Pengisian Solar'}>
        <form onSubmit={submit} className="space-y-3.5">
          <div>
            <Label>Unit</Label>
            <Select value={form.unitId} onChange={(e) => setForm({ ...form, unitId: e.target.value })} required>
              <option value="">Pilih unit</option>
              {units.map((u) => <option key={u.id} value={u.id}>{u.namaUnit}</option>)}
            </Select>
          </div>
          <div>
            <Label>Tanggal isi</Label>
            <Input type="date" value={form.tanggal} onChange={(e) => setForm({ ...form, tanggal: e.target.value })} required />
          </div>
          <div>
            <Label>Jumlah (liter)</Label>
            <Input type="number" min="0" step="0.1" value={form.jumlahLiter} onChange={(e) => setForm({ ...form, jumlahLiter: e.target.value })} placeholder="cth. 50" required />
          </div>
          <div>
            <Label>Interval isi ulang (hari) — opsional</Label>
            <Input type="number" min="0" value={form.intervalHari} onChange={(e) => setForm({ ...form, intervalHari: e.target.value })} placeholder="cth. 7 (akan diingatkan isi lagi 7 hari kemudian)" />
            {form.intervalHari && form.tanggal && (
              <p className="mt-1 text-xs text-brand-600">
                Jadwal isi berikutnya: <strong>{addDays(form.tanggal, form.intervalHari)}</strong>
              </p>
            )}
          </div>
          <div>
            <Label>No. dokumen (opsional)</Label>
            <Input value={form.noDokumen || ''} onChange={(e) => setForm({ ...form, noDokumen: e.target.value })} placeholder="cth. PLTK/1/I/2026" />
          </div>
          <div>
            <Label>Catatan (opsional)</Label>
            <Input value={form.catatan || ''} onChange={(e) => setForm({ ...form, catatan: e.target.value })} placeholder="Catatan tambahan" />
          </div>
          <div className="mt-1 flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>Batal</Button>
            <Button type="submit">{editing ? 'Simpan Perubahan' : 'Simpan'}</Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
