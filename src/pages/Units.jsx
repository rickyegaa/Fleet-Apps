import { useMemo, useState } from 'react'
import { Plus, Search, Pencil, Trash2, Truck } from 'lucide-react'
import { useData } from '../context/DataContext'
import { Card, Button, Input, Select, Label, Badge, KodeChip, EmptyState, Modal } from '../components/UI'
import { confirmDelete, successToast } from '../lib/alert'

const emptyForm = { kodeAlat: '', kodeEquipment: '', namaUnit: '', noPolisi: '', jenis: 'TRUK', operator: '', pic: '', status: 'aktif' }

export default function Units() {
  const { units, addUnit, updateUnit, deleteUnit, JENIS_UNIT_OPTIONS } = useData()
  const [query, setQuery] = useState('')
  const [jenisFilter, setJenisFilter] = useState('semua')
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(emptyForm)

  const filtered = useMemo(() => {
    return units.filter((u) => {
      const matchesQuery = `${u.namaUnit} ${u.kodeAlat} ${u.noPolisi} ${u.operator}`.toLowerCase().includes(query.toLowerCase())
      const matchesJenis = jenisFilter === 'semua' || u.jenis === jenisFilter
      return matchesQuery && matchesJenis
    })
  }, [units, query, jenisFilter])

  const openAdd = () => { setEditing(null); setForm(emptyForm); setModalOpen(true) }
  const openEdit = (u) => { setEditing(u); setForm(u); setModalOpen(true) }

  const submit = async (e) => {
    e.preventDefault()
    if (!form.namaUnit) return
    if (editing) updateUnit(editing.id, form)
    else addUnit(form)
    setModalOpen(false)
    await successToast(editing ? 'Unit diperbarui' : 'Unit baru ditambahkan')
  }

  const onDelete = async (u) => {
    const ok = await confirmDelete(`Unit "${u.namaUnit}" beserta seluruh riwayat solar, maintenance, dan sparepart-nya`)
    if (!ok) return
    deleteUnit(u.id)
    await successToast('Unit dihapus')
  }

  return (
    <div>
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-xl font-semibold text-base-900 sm:text-2xl">Unit Alat</h1>
          <p className="mt-1 text-sm text-base-800/60">Daftar unit alat berat, truk, dan kendaraan dinas.</p>
        </div>
        <Button onClick={openAdd}><Plus size={16} /> Tambah Unit</Button>
      </div>

      <div className="mb-4 flex flex-col gap-2.5 sm:flex-row">
        <div className="relative flex-1">
          <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-base-800/40" />
          <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Cari nama unit, kode alat, plat nomor, operator..." className="pl-9" />
        </div>
        <Select value={jenisFilter} onChange={(e) => setJenisFilter(e.target.value)} className="sm:w-48">
          <option value="semua">Semua jenis</option>
          {JENIS_UNIT_OPTIONS.map((j) => <option key={j} value={j}>{j}</option>)}
        </Select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon={Truck} title="Tidak ada unit" description="Tambahkan unit alat baru atau ubah kata kunci pencarian." action={<Button onClick={openAdd}><Plus size={16} /> Tambah Unit</Button>} />
      ) : (
        <Card className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-sm">
            <thead>
              <tr className="border-b border-base-200 text-left text-xs uppercase text-base-800/50">
                <th className="px-4 py-3 font-medium">Kode Alat</th>
                <th className="px-4 py-3 font-medium">Nama Unit</th>
                <th className="px-4 py-3 font-medium">Jenis</th>
                <th className="px-4 py-3 font-medium">Plat Nomor</th>
                <th className="px-4 py-3 font-medium">Operator</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-base-200">
              {filtered.map((u) => (
                <tr key={u.id} className="hover:bg-base-50">
                  <td className="px-4 py-3"><KodeChip>{u.kodeAlat || '—'}</KodeChip></td>
                  <td className="px-4 py-3 font-medium text-base-900">{u.namaUnit}</td>
                  <td className="px-4 py-3"><Badge tone="brand">{u.jenis}</Badge></td>
                  <td className="px-4 py-3 text-base-800/70">{u.noPolisi || '—'}</td>
                  <td className="px-4 py-3 text-base-800/70">{u.operator || '—'}</td>
                  <td className="px-4 py-3">
                    <Badge tone={u.status === 'aktif' ? 'teal' : 'danger'}>{u.status}</Badge>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1">
                      <button onClick={() => openEdit(u)} className="rounded-md p-1.5 text-base-800/60 hover:bg-base-100 hover:text-base-900" aria-label="Ubah">
                        <Pencil size={15} />
                      </button>
                      <button onClick={() => onDelete(u)} className="rounded-md p-1.5 text-base-800/60 hover:bg-danger-50 hover:text-danger-600" aria-label="Hapus">
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Ubah Unit' : 'Tambah Unit Baru'} wide>
        <form onSubmit={submit} className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          <div>
            <Label>Kode alat</Label>
            <Input value={form.kodeAlat} onChange={(e) => setForm({ ...form, kodeAlat: e.target.value })} placeholder="cth. 7K07TRK020" />
          </div>
          <div>
            <Label>Nama unit</Label>
            <Input value={form.namaUnit} onChange={(e) => setForm({ ...form, namaUnit: e.target.value })} placeholder="cth. KLT T 01" required />
          </div>
          <div>
            <Label>Jenis</Label>
            <Select value={form.jenis} onChange={(e) => setForm({ ...form, jenis: e.target.value })}>
              {JENIS_UNIT_OPTIONS.map((j) => <option key={j} value={j}>{j}</option>)}
            </Select>
          </div>
          <div>
            <Label>Plat nomor</Label>
            <Input value={form.noPolisi || ''} onChange={(e) => setForm({ ...form, noPolisi: e.target.value })} placeholder="cth. P 8207 VR" />
          </div>
          <div>
            <Label>Operator</Label>
            <Input value={form.operator || ''} onChange={(e) => setForm({ ...form, operator: e.target.value })} placeholder="Nama operator/sopir" />
          </div>
          <div>
            <Label>Penanggung jawab (PIC)</Label>
            <Input value={form.pic || ''} onChange={(e) => setForm({ ...form, pic: e.target.value })} placeholder="Nama PIC" />
          </div>
          <div>
            <Label>Status</Label>
            <Select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
              <option value="aktif">Aktif</option>
              <option value="nonaktif">Nonaktif</option>
              <option value="perbaikan">Dalam Perbaikan</option>
            </Select>
          </div>
          <div className="sm:col-span-2 mt-1 flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>Batal</Button>
            <Button type="submit">{editing ? 'Simpan Perubahan' : 'Tambah Unit'}</Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
