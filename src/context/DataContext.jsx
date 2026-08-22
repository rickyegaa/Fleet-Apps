import { createContext, useContext, useEffect, useState, useCallback, useMemo } from 'react'
import { loadJSON, saveJSON, uid } from '../lib/storage'
import unitsSeed from '../data/units.seed.json'
import transactionsSeed from '../data/transactions.seed.json'

const DataContext = createContext(null)

const JENIS_UNIT_OPTIONS = ['TRUK', 'ALAT BERAT', 'TRAKTOR', 'GRABER', 'KEND DINAS', 'LAINNYA']

export function DataProvider({ children }) {
  const [units, setUnits] = useState(() => loadJSON('units', []))
  const [fuelLogs, setFuelLogs] = useState(() => loadJSON('fuelLogs', []))
  const [maintenanceLogs, setMaintenanceLogs] = useState(() => loadJSON('maintenanceLogs', []))
  const [sparepartLogs, setSparepartLogs] = useState(() => loadJSON('sparepartLogs', []))
  const [sampleLoaded, setSampleLoaded] = useState(() => loadJSON('sampleLoaded', false))

  useEffect(() => { saveJSON('units', units) }, [units])
  useEffect(() => { saveJSON('fuelLogs', fuelLogs) }, [fuelLogs])
  useEffect(() => { saveJSON('maintenanceLogs', maintenanceLogs) }, [maintenanceLogs])
  useEffect(() => { saveJSON('sparepartLogs', sparepartLogs) }, [sparepartLogs])
  useEffect(() => { saveJSON('sampleLoaded', sampleLoaded) }, [sampleLoaded])

  // ---------- Units CRUD ----------
  const addUnit = useCallback((unit) => {
    const newUnit = { id: uid('unit'), status: 'aktif', ...unit }
    setUnits((prev) => [...prev, newUnit])
    return newUnit
  }, [])

  const updateUnit = useCallback((id, patch) => {
    setUnits((prev) => prev.map((u) => (u.id === id ? { ...u, ...patch } : u)))
  }, [])

  const deleteUnit = useCallback((id) => {
    setUnits((prev) => prev.filter((u) => u.id !== id))
    setFuelLogs((prev) => prev.filter((r) => r.unitId !== id))
    setMaintenanceLogs((prev) => prev.filter((r) => r.unitId !== id))
    setSparepartLogs((prev) => prev.filter((r) => r.unitId !== id))
  }, [])

  // ---------- Fuel (solar) CRUD ----------
  const addFuelLog = useCallback((log) => {
    const rec = { id: uid('fuel'), ...log }
    setFuelLogs((prev) => [rec, ...prev])
    return rec
  }, [])
  const updateFuelLog = useCallback((id, patch) => {
    setFuelLogs((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)))
  }, [])
  const deleteFuelLog = useCallback((id) => {
    setFuelLogs((prev) => prev.filter((r) => r.id !== id))
  }, [])

  // ---------- Maintenance CRUD ----------
  const addMaintenanceLog = useCallback((log) => {
    const rec = { id: uid('mnt'), status: 'selesai', ...log }
    setMaintenanceLogs((prev) => [rec, ...prev])
    return rec
  }, [])
  const updateMaintenanceLog = useCallback((id, patch) => {
    setMaintenanceLogs((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)))
  }, [])
  const deleteMaintenanceLog = useCallback((id) => {
    setMaintenanceLogs((prev) => prev.filter((r) => r.id !== id))
  }, [])

  // ---------- Sparepart CRUD ----------
  const addSparepartLog = useCallback((log) => {
    const rec = { id: uid('sp'), ...log }
    setSparepartLogs((prev) => [rec, ...prev])
    return rec
  }, [])
  const updateSparepartLog = useCallback((id, patch) => {
    setSparepartLogs((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)))
  }, [])
  const deleteSparepartLog = useCallback((id) => {
    setSparepartLogs((prev) => prev.filter((r) => r.id !== id))
  }, [])

  // ---------- Load real historical data extracted from the user's spreadsheet ----------
  const loadSampleData = useCallback(() => {
    const unitIdByEquipment = {}
    const newUnits = unitsSeed.map((u) => {
      const id = uid('unit')
      if (u.kodeEquipment) unitIdByEquipment[u.kodeEquipment] = id
      return {
        id,
        kodeAlat: u.kodeAlat,
        kodeEquipment: u.kodeEquipment,
        namaUnit: u.namaUnit,
        noPolisi: u.noPolisi,
        jenis: u.jenis,
        operator: u.operator,
        pic: u.pic,
        status: 'aktif',
      }
    })

    const newFuel = []
    const newSparepart = []
    const newMaintenance = []

    transactionsSeed.forEach((t) => {
      const unitId = t.kodeEquipment ? unitIdByEquipment[t.kodeEquipment] : null
      if (!unitId) return // skip rows we can't tie to a known unit
      if (t.kategori === 'solar') {
        newFuel.push({
          id: uid('fuel'),
          unitId,
          tanggal: t.tanggal,
          jumlahLiter: Number(t.jumlah) || 0,
          noDokumen: t.noDokumen || '',
          catatan: '',
        })
      } else if (t.kategori === 'sparepart') {
        newSparepart.push({
          id: uid('sp'),
          unitId,
          tanggal: t.tanggal,
          namaSparepart: t.namaMaterial,
          jumlah: Number(t.jumlah) || 0,
          satuan: t.satuan || '',
          noDokumen: t.noDokumen || '',
          biaya: null,
        })
      } else if (t.kategori === 'maintenance') {
        newMaintenance.push({
          id: uid('mnt'),
          unitId,
          tanggal: t.tanggal,
          jenisMaintenance: 'Servis / Perbaikan',
          deskripsi: t.namaMaterial,
          biaya: null,
          status: 'selesai',
          jadwalBerikutnya: '',
        })
      }
    })

    setUnits(newUnits)
    setFuelLogs(newFuel)
    setSparepartLogs(newSparepart)
    setMaintenanceLogs(newMaintenance)
    setSampleLoaded(true)
  }, [])

  const clearAllData = useCallback(() => {
    setUnits([])
    setFuelLogs([])
    setMaintenanceLogs([])
    setSparepartLogs([])
    setSampleLoaded(false)
  }, [])

  const unitsById = useMemo(() => {
    const map = {}
    units.forEach((u) => { map[u.id] = u })
    return map
  }, [units])

  const value = {
    units, unitsById, addUnit, updateUnit, deleteUnit,
    fuelLogs, addFuelLog, updateFuelLog, deleteFuelLog,
    maintenanceLogs, addMaintenanceLog, updateMaintenanceLog, deleteMaintenanceLog,
    sparepartLogs, addSparepartLog, updateSparepartLog, deleteSparepartLog,
    loadSampleData, clearAllData, sampleLoaded,
    JENIS_UNIT_OPTIONS,
  }

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>
}

export function useData() {
  const ctx = useContext(DataContext)
  if (!ctx) throw new Error('useData harus dipakai di dalam <DataProvider>')
  return ctx
}
