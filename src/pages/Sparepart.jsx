import { useMemo, useState } from 'react'
import { Plus, Search, Pencil, Trash2, Cog } from 'lucide-react'
import { useData } from '../context/DataContext'
import { Card, Button, Input, Select, Label, EmptyState, Modal, KodeChip, DueBadge } from '../components/UI'
import { addDays, getDueStatus, formatDueLabel } from '../lib/dueStatus'
import { confirmDelete, successToast } from '../lib/alert'

const emptyForm = { unitId: '', tanggal: new Date().toISOString().slice(0, 10), namaSparepart: '', jumlah: '', satuan: 'bh', intervalHari: '', noDokumen: '', biaya: '' }

export default function Sparepart() {
  const { units, sparepartLogs, addSparepartLog, updateSparepartLog, deleteSparepartLog, unitsById } = useData()
  const [query, setQuery] = useState('')
  const [unitFilter, setUnitFilter] = useState('semua')
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(emptyForm)

  const filtered = useMemo(() => {
    return sparepartLogs
      .filter((r) => {
        const unit = unitsById[r.unitId]
        const matchesQuery = `${unit?.namaUnit || ''} ${r.namaSparepart || ''}`.toLowerCase().includes(query.toLowerCase())
        const matchesUnit = unitFilter === 'semua' || r.unitId === unitFilter
        return matchesQuery && matchesUnit
      })
      .sort((a, b) => (b.tanggal || '').localeCompare(a.tanggal || ''))
  }, [sparepartLogs, query, unitFilter, unitsById])

  const openAdd = () => { setEditing(null); setForm(emptyForm); setModalOpen(true) }
  const openEdit = (r) => { setEditing(r); setForm({ ...emptyForm, ...r, intervalHari: r.intervalHari || '' }); setModalOpen(true) }

  const submit = async (e) => {
    e.preventDefault()
    if (!form.unitId || !form.namaSparepart) return
    const tanggalBerikutnya = form.intervalHari ? addDays(form.tanggal, form.intervalHari) : ''
    const payload = {
      ...form,
      jumlah: Number(form.jumlah) || 0,
      biaya: form.biaya ? Number(form.biaya) : null,
      intervalHari: form.intervalHari ? Number(form.intervalHari) : null,
      tanggalBerikutnya,
    }
    if (editing) updateSparepartLog(editing.id, payload)
    else addSparepartLog(payload)
    setModalOpen(false)
    await successToast(editing ? 'Catatan sparepart diperbarui' : 'Penggantian sparepart tercatat')
  }

  const onDelete = async (r) => {
    const ok = await confirmDelete(`Catatan sparepart "${r.namaSparepart}"`)
    if (!ok) return
    deleteSparepartLog(r.id)
    await successToast('Catatan sparepart dihapus')
  }

  return (
    <div>
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-xl font-semibold text-base-900 sm:text-2xl">Sparepart</h1>
          <p className="mt-1 text-sm text-base-800/60">Riwayat pergantian sparepart, lengkap dengan pengingat jatuh tempo ganti berikutnya (mis. ban, oli, filter).</p>
        </div>
        <Button onClick={openAdd} disabled={units.length === 0}><Plus size={16} /> Catat Sparepart</Button>
      </div>

      {units.length === 0 ? (
        <EmptyState icon={Cog} title="Belum ada unit alat" description="Tambahkan unit alat terlebih dahulu di menu Unit Alat." />
      ) : (
        <>
          <div className="mb-4 flex flex-col gap-2.5 sm:flex-row">
            <div className="relative flex-1">
              <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-base-800/40" />
              <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Cari unit atau nama sparepart..." className="pl-9" />
            </div>
            <Select value={unitFilter} onChange={(e) => setUnitFilter(e.target.value)} className="sm:w-56">
              <option value="semua">Semua unit</option>
              {units.map((u) => <option key={u.id} value={u.id}>{u.namaUnit}</option>)}
            </Select>
          </div>

          {filtered.length === 0 ? (
            <EmptyState icon={Cog} title="Belum ada catatan" description="Belum ada catatan sparepart yang cocok dengan filter." action={<Button onClick={openAdd}><Plus size={16} /> Catat Sparepart</Button>} />
          ) : (
            <Card className="overflow-x-auto">
              <table className="w-full min-w-[780px] text-sm">
                <thead>
                  <tr className="border-b border-base-200 text-left text-xs uppercase text-base-800/50">
                    <th className="px-4 py-3 font-medium">Tanggal</th>
                    <th className="px-4 py-3 font-medium">Unit</th>
                    <th className="px-4 py-3 font-medium">Nama Sparepart</th>
                    <th className="px-4 py-3 font-medium">Jumlah</th>
                    <th className="px-4 py-3 font-medium">Ganti Berikutnya</th>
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
                        <td className="px-4 py-3 max-w-[220px] truncate text-base-800/70" title={r.namaSparepart}>{r.namaSparepart}</td>
                        <td className="px-4 py-3 text-base-900">{r.jumlah} {r.satuan}</td>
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

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Ubah Sparepart' : 'Catat Sparepart'} wide>
        <form onSubmit={submit} className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          <div>
            <Label>Unit</Label>
            <Select value={form.unitId} onChange={(e) => setForm({ ...form, unitId: e.target.value })} required>
              <option value="">Pilih unit</option>
              {units.map((u) => <option key={u.id} value={u.id}>{u.namaUnit}</option>)}
            </Select>
          </div>
          <div>
            <Label>Tanggal ganti</Label>
            <Input type="date" value={form.tanggal} onChange={(e) => setForm({ ...form, tanggal: e.target.value })} required />
          </div>
          <div className="sm:col-span-2">
            <Label>Nama sparepart</Label>
            <Input value={form.namaSparepart} onChange={(e) => setForm({ ...form, namaSparepart: e.target.value })} placeholder="cth. Ban Belakang / Bearing Roda" required />
          </div>
          <div>
            <Label>Jumlah</Label>
            <Input type="number" min="0" value={form.jumlah} onChange={(e) => setForm({ ...form, jumlah: e.target.value })} placeholder="cth. 2" />
          </div>
          <div>
            <Label>Satuan</Label>
            <Input value={form.satuan} onChange={(e) => setForm({ ...form, satuan: e.target.value })} placeholder="bh / set / pcs" />
          </div>
          <div className="sm:col-span-2">
            <Label>Interval ganti berikutnya (hari) — opsional</Label>
            <Input type="number" min="0" value={form.intervalHari} onChange={(e) => setForm({ ...form, intervalHari: e.target.value })} placeholder="cth. 180 (akan diingatkan ganti lagi ±6 bulan kemudian)" />
            {form.intervalHari && form.tanggal && (
              <p className="mt-1 text-xs text-brand-600">
                Jadwal ganti berikutnya: <strong>{addDays(form.tanggal, form.intervalHari)}</strong>
              </p>
            )}
          </div>
          <div>
            <Label>No. dokumen (opsional)</Label>
            <Input value={form.noDokumen || ''} onChange={(e) => setForm({ ...form, noDokumen: e.target.value })} placeholder="cth. PLTK/19/I/2026" />
          </div>
          <div>
            <Label>Biaya (opsional)</Label>
            <Input type="number" min="0" value={form.biaya || ''} onChange={(e) => setForm({ ...form, biaya: e.target.value })} placeholder="Rp" />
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
