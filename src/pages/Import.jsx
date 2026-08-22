import { useRef, useState } from 'react'
import * as XLSX from 'xlsx'
import { UploadCloud, Database, Trash2, CheckCircle2, AlertCircle } from 'lucide-react'
import { useData } from '../context/DataContext'
import { Card, Button, Select, Label } from '../components/UI'
import { confirmDialog, successToast, alertError, alertSuccess } from '../lib/alert'

const CATEGORY_FIELDS = {
  solar: [
    { key: 'namaUnit', label: 'Nama Unit', required: true },
    { key: 'tanggal', label: 'Tanggal', required: true },
    { key: 'jumlahLiter', label: 'Jumlah (liter)', required: true },
    { key: 'noDokumen', label: 'No. Dokumen', required: false },
  ],
  sparepart: [
    { key: 'namaUnit', label: 'Nama Unit', required: true },
    { key: 'tanggal', label: 'Tanggal', required: true },
    { key: 'namaSparepart', label: 'Nama Sparepart', required: true },
    { key: 'jumlah', label: 'Jumlah', required: false },
    { key: 'satuan', label: 'Satuan', required: false },
    { key: 'noDokumen', label: 'No. Dokumen', required: false },
  ],
  maintenance: [
    { key: 'namaUnit', label: 'Nama Unit', required: true },
    { key: 'tanggal', label: 'Tanggal', required: true },
    { key: 'deskripsi', label: 'Deskripsi Pekerjaan', required: true },
    { key: 'jenisMaintenance', label: 'Jenis Maintenance', required: false },
  ],
}

export default function Import() {
  const { units, addUnit, addFuelLog, addSparepartLog, addMaintenanceLog, loadSampleData, clearAllData, sampleLoaded } = useData()
  const fileInputRef = useRef(null)

  const [category, setCategory] = useState('solar')
  const [rows, setRows] = useState(null)
  const [headers, setHeaders] = useState([])
  const [mapping, setMapping] = useState({})
  const [result, setResult] = useState(null)

  const handleFile = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (evt) => {
      const wb = XLSX.read(evt.target.result, { type: 'binary', cellDates: true })
      const sheet = wb.Sheets[wb.SheetNames[0]]
      const json = XLSX.utils.sheet_to_json(sheet, { defval: '' })
      if (json.length === 0) {
        alertError('File kosong', 'File tidak memiliki baris data yang bisa dibaca.')
        return
      }
      setHeaders(Object.keys(json[0]))
      setRows(json)
      setMapping({})
      setResult(null)
    }
    reader.readAsBinaryString(file)
  }

  const fields = CATEGORY_FIELDS[category]

  const runImport = async () => {
    const missing = fields.filter((f) => f.required && !mapping[f.key])
    if (missing.length > 0) {
      await alertError('Kolom belum lengkap', `Kolom wajib belum dipetakan: ${missing.map((m) => m.label).join(', ')}`)
      return
    }

    const unitByName = {}
    units.forEach((u) => { unitByName[u.namaUnit.trim().toLowerCase()] = u.id })

    let created = 0, matched = 0, imported = 0, skipped = 0

    rows.forEach((row) => {
      const namaUnitRaw = String(row[mapping.namaUnit] ?? '').trim()
      if (!namaUnitRaw) { skipped++; return }
      const key = namaUnitRaw.toLowerCase()
      let unitId = unitByName[key]
      if (!unitId) {
        const newUnit = addUnit({ namaUnit: namaUnitRaw, jenis: 'LAINNYA', kodeAlat: '', kodeEquipment: '', noPolisi: '', operator: '', pic: '' })
        unitByName[key] = newUnit.id
        unitId = newUnit.id
        created++
      } else {
        matched++
      }

      const tanggalRaw = row[mapping.tanggal]
      let tanggal = ''
      if (tanggalRaw instanceof Date) tanggal = tanggalRaw.toISOString().slice(0, 10)
      else if (tanggalRaw) tanggal = String(tanggalRaw)

      if (category === 'solar') {
        const jumlah = Number(row[mapping.jumlahLiter]) || 0
        addFuelLog({ unitId, tanggal, jumlahLiter: jumlah, noDokumen: mapping.noDokumen ? String(row[mapping.noDokumen] ?? '') : '', catatan: '', intervalHari: null, tanggalBerikutnya: '' })
      } else if (category === 'sparepart') {
        addSparepartLog({
          unitId, tanggal,
          namaSparepart: String(row[mapping.namaSparepart] ?? ''),
          jumlah: mapping.jumlah ? Number(row[mapping.jumlah]) || 0 : 0,
          satuan: mapping.satuan ? String(row[mapping.satuan] ?? '') : '',
          noDokumen: mapping.noDokumen ? String(row[mapping.noDokumen] ?? '') : '',
          biaya: null, intervalHari: null, tanggalBerikutnya: '',
        })
      } else if (category === 'maintenance') {
        addMaintenanceLog({
          unitId, tanggal,
          deskripsi: String(row[mapping.deskripsi] ?? ''),
          jenisMaintenance: mapping.jenisMaintenance ? String(row[mapping.jenisMaintenance] ?? '') : 'Lainnya',
          status: 'selesai', biaya: null, jadwalBerikutnya: '',
        })
      }
      imported++
    })

    setResult({ ok: true, imported, created, matched, skipped })
    setRows(null)
    setHeaders([])
    setMapping({})
    if (fileInputRef.current) fileInputRef.current.value = ''
    await successToast(`${imported} baris berhasil diimpor`)
  }

  const handleLoadSample = async () => {
    loadSampleData()
    await alertSuccess('Data historis dimuat', '68 unit alat dan ribuan transaksi dari spreadsheet kamu sudah masuk ke aplikasi.')
  }

  const handleReset = async () => {
    const ok = await confirmDialog({
      title: 'Reset semua data?',
      text: 'Seluruh unit, catatan solar, maintenance, dan sparepart akan dihapus permanen dari browser ini.',
      confirmText: 'Ya, Reset',
      danger: true,
    })
    if (!ok) return
    clearAllData()
    await successToast('Semua data telah direset')
  }

  return (
    <div>
      <div className="mb-5">
        <h1 className="font-display text-xl font-semibold text-base-900 sm:text-2xl">Import Data</h1>
        <p className="mt-1 text-sm text-base-800/60">Muat data historis dari spreadsheet kamu, atau unggah file bulanan berikutnya.</p>
      </div>

      <Card className="mb-5 p-4 sm:p-5">
        <div className="flex items-start gap-3">
          <div className="rounded-xl bg-teal-50 p-2 text-teal-600"><Database size={18} /></div>
          <div className="flex-1">
            <h3 className="font-display text-sm font-semibold text-base-900">Data historis dari spreadsheet AU58 kamu</h3>
            <p className="mt-1 text-sm text-base-800/60">
              68 unit alat dan ±5.200 transaksi (solar, sparepart, maintenance) yang sudah diekstrak dan diklasifikasikan otomatis dari file yang kamu kirim akan dimuat ke aplikasi ini.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Button onClick={handleLoadSample} disabled={sampleLoaded}>
                {sampleLoaded ? 'Sudah dimuat' : 'Muat data historis'}
              </Button>
              {sampleLoaded && (
                <Button variant="secondary" onClick={handleReset}>
                  <Trash2 size={15} /> Reset semua data
                </Button>
              )}
            </div>
          </div>
        </div>
      </Card>

      <Card className="p-4 sm:p-5">
        <div className="flex items-start gap-3">
          <div className="rounded-xl bg-amber-50 p-2 text-amber-600"><UploadCloud size={18} /></div>
          <div className="flex-1">
            <h3 className="font-display text-sm font-semibold text-base-900">Unggah file bulanan (Excel/CSV)</h3>
            <p className="mt-1 text-sm text-base-800/60">
              Untuk data periode berikutnya. Pilih kategori data, unggah file, lalu cocokkan kolom di file kamu dengan kolom yang dibutuhkan aplikasi.
            </p>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <Label>Kategori data</Label>
                <Select value={category} onChange={(e) => { setCategory(e.target.value); setRows(null); setMapping({}); setResult(null) }}>
                  <option value="solar">Solar / BBM</option>
                  <option value="sparepart">Sparepart</option>
                  <option value="maintenance">Maintenance</option>
                </Select>
              </div>
              <div>
                <Label>File (.xlsx, .xls, .csv)</Label>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".xlsx,.xls,.csv"
                  onChange={handleFile}
                  className="block w-full text-sm text-base-800/70 file:mr-3 file:rounded-lg file:border-0 file:bg-base-100 file:px-3 file:py-2 file:text-sm file:font-medium file:text-base-900 hover:file:bg-base-200"
                />
              </div>
            </div>

            {rows && (
              <div className="mt-5">
                <p className="mb-2 text-xs font-medium uppercase tracking-wide text-base-800/50">
                  Cocokkan kolom ({rows.length} baris terbaca)
                </p>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {fields.map((f) => (
                    <div key={f.key}>
                      <Label>{f.label}{f.required && <span className="text-danger-500"> *</span>}</Label>
                      <Select value={mapping[f.key] || ''} onChange={(e) => setMapping({ ...mapping, [f.key]: e.target.value })}>
                        <option value="">— tidak dipetakan —</option>
                        {headers.map((h) => <option key={h} value={h}>{h}</option>)}
                      </Select>
                    </div>
                  ))}
                </div>

                <div className="mt-4 overflow-x-auto rounded-xl border border-base-200">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="bg-base-50 text-left text-base-800/60">
                        {headers.map((h) => <th key={h} className="px-3 py-2 font-medium whitespace-nowrap">{h}</th>)}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-base-200">
                      {rows.slice(0, 3).map((r, i) => (
                        <tr key={i}>
                          {headers.map((h) => <td key={h} className="px-3 py-2 whitespace-nowrap text-base-800/70">{String(r[h])}</td>)}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="mt-4 flex justify-end">
                  <Button onClick={runImport}>Import {rows.length} baris</Button>
                </div>
              </div>
            )}

            {result && (
              <div className={`mt-4 flex items-start gap-2 rounded-xl p-3 text-sm ${result.ok ? 'bg-teal-50 text-teal-600' : 'bg-danger-50 text-danger-600'}`}>
                {result.ok ? <CheckCircle2 size={16} className="mt-0.5 shrink-0" /> : <AlertCircle size={16} className="mt-0.5 shrink-0" />}
                {result.ok ? (
                  <span>
                    Berhasil mengimpor {result.imported} baris. {result.matched} baris cocok dengan unit yang sudah ada,
                    {' '}{result.created} unit baru dibuat otomatis{result.skipped > 0 ? `, ${result.skipped} baris dilewati (unit kosong)` : ''}.
                  </span>
                ) : result.message}
              </div>
            )}
          </div>
        </div>
      </Card>
    </div>
  )
}
