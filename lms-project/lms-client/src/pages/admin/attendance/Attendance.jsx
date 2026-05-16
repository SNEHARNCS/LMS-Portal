import { useState, useEffect, useCallback } from 'react'
import {
  getAttendanceByDate, getAttendanceStats,
  markBulkAttendance, scanQR, exportAttendance
} from '../../../services/attendanceService'
import QRScanner from '../../../components/QRScanner'
import toast from 'react-hot-toast'
import {
  Users, CheckCircle, XCircle, TrendingUp,
  Download, RefreshCw, QrCode, ClipboardList,
  ChevronLeft, ChevronRight, Loader2,
  CheckCheck
} from 'lucide-react'
import { format } from 'date-fns'

const Attendance = () => {
  const [tab, setTab] = useState('manual')
  const [date, setDate] = useState(new Date().toISOString().split('T')[0])
  const [records, setRecords] = useState([])
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [attendance, setAttendance] = useState({}) // { studentId: boolean }
  const [scanResult, setScanResult] = useState(null)
  const [scanning, setScanning] = useState(false)

  const fetchData = useCallback(async () => {
    setLoading(true)
    try {
      const [r, s] = await Promise.all([
        getAttendanceByDate(date),
        getAttendanceStats()
      ])
      setRecords(r)
      setStats(s)
      // init attendance state
      const init = {}
      r.forEach(rec => { init[rec.student._id] = rec.present })
      setAttendance(init)
    } catch {
      toast.error('Failed to load attendance')
    } finally { setLoading(false) }
  }, [date])

  useEffect(() => { fetchData() }, [fetchData])

  const toggleAttendance = (studentId) => {
    setAttendance(prev => ({ ...prev, [studentId]: !prev[studentId] }))
  }

  const markAllPresent = () => {
    const all = {}
    records.forEach(r => { all[r.student._id] = true })
    setAttendance(all)
  }

  const markAllAbsent = () => {
    const all = {}
    records.forEach(r => { all[r.student._id] = false })
    setAttendance(all)
  }

  const saveAttendance = async () => {
    setSaving(true)
    try {
      const attendanceRecords = Object.entries(attendance).map(([studentId, present]) => ({
        studentId, present
      }))
      await markBulkAttendance({ records: attendanceRecords, date })
      toast.success('Attendance saved!')
      fetchData()
    } catch {
      toast.error('Failed to save attendance')
    } finally { setSaving(false) }
  }

  const handleQRScan = async (token) => {
    setScanResult(null)
    try {
      const result = await scanQR(token)
      setScanResult({ success: true, ...result })
      if (!result.alreadyMarked) toast.success(`✓ ${result.student.name} marked present`)
      else toast('Already marked present', { icon: '⚠️' })
      fetchData()
    } catch (err) {
      setScanResult({ success: false, message: err.response?.data?.message || 'Invalid QR code' })
      toast.error('Invalid QR code')
    }
  }

  const changeDate = (direction) => {
    const d = new Date(date)
    d.setDate(d.getDate() + direction)
    setDate(d.toISOString().split('T')[0])
  }

  const presentCount = Object.values(attendance).filter(Boolean).length
  const absentCount = records.length - presentCount

  const statCards = [
    { icon: Users, label: 'Total Students', value: stats?.totalStudents ?? 0, sub: 'Enrolled students', color: 'bg-blue-500' },
    { icon: CheckCircle, label: 'Present Today', value: stats?.presentToday ?? 0, sub: 'Students marked present', color: 'bg-green-500' },
    { icon: XCircle, label: 'Absent Today', value: stats?.absentToday ?? 0, sub: 'Students marked absent', color: 'bg-red-500' },
    { icon: TrendingUp, label: 'Attendance Rate', value: `${stats?.attendanceRate ?? 0}%`, sub: 'Overall attendance rate', color: 'bg-purple-500' },
  ]

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Attendance Management</h1>
          <p className="text-sm text-gray-400 mt-0.5">Mark and track student attendance</p>
        </div>
        <button
          onClick={() => exportAttendance(date, 'xlsx')}
          className="btn-secondary flex items-center gap-2"
        >
          <Download size={16} /> Export
        </button>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-4 gap-4">
        {statCards.map(({ icon: Icon, label, value, sub, color }) => (
          <div key={label} className="stat-card">
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-500">{label}</p>
              <div className={`p-2 rounded-lg ${color}`}><Icon size={16} className="text-white" /></div>
            </div>
            <p className="text-2xl font-bold text-gray-800">{value}</p>
            <p className="text-xs text-gray-400">{sub}</p>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 border-b border-gray-200">
        {[
          { key: 'manual', icon: ClipboardList, label: 'Manual Attendance' },
          { key: 'scanner', icon: QrCode, label: 'Attendance Scanner' },
        ].map(({ key, icon: Icon, label }) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
              tab === key ? 'border-green-600 text-green-700' : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            <Icon size={15} /> {label}
          </button>
        ))}
      </div>

      {/* Manual Attendance */}
      {tab === 'manual' && (
        <div className="card">
          {/* Date Selector */}
          <div className="flex items-start justify-between mb-6">
            <div>
              <h2 className="text-base font-semibold text-gray-800 mb-1">Student Attendance</h2>
              <p className="text-xs text-gray-400">Attendance for {format(new Date(date + 'T00:00:00'), 'dd MMMM yyyy')}</p>
            </div>
            <div className="flex flex-col items-end gap-3">
              <div className="flex items-center gap-2">
                <button onClick={() => changeDate(-1)} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                  <ChevronLeft size={16} />
                </button>
                <input
                  type="date"
                  value={date}
                  onChange={e => setDate(e.target.value)}
                  className="input-field text-sm py-1.5 w-36"
                />
                <button onClick={() => changeDate(1)} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                  <ChevronRight size={16} />
                </button>
                <button onClick={fetchData} className="p-2 hover:bg-gray-100 rounded-lg transition-colors" title="Refresh">
                  <RefreshCw size={16} />
                </button>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <span className="text-gray-500">{presentCount} present · {absentCount} absent</span>
                <button onClick={() => exportAttendance(date, 'csv')} className="text-green-600 hover:underline text-xs">Export CSV</button>
              </div>
            </div>
          </div>

          {/* Bulk Actions */}
          <div className="flex items-center gap-2 mb-4">
            <button onClick={markAllPresent} className="flex items-center gap-1.5 text-xs px-3 py-1.5 bg-green-50 text-green-700 rounded-lg hover:bg-green-100 transition-colors">
              <CheckCheck size={14} /> Mark All Present
            </button>
            <button onClick={markAllAbsent} className="flex items-center gap-1.5 text-xs px-3 py-1.5 bg-red-50 text-red-700 rounded-lg hover:bg-red-100 transition-colors">
              <XCircle size={14} /> Mark All Absent
            </button>
          </div>

          {/* Attendance Table */}
          {loading ? (
            <div className="flex justify-center py-12"><Loader2 className="animate-spin text-green-600" size={28} /></div>
          ) : records.length === 0 ? (
            <div className="text-center py-12 text-gray-400">No students found</div>
          ) : (
            <div className="space-y-2 mb-6">
              {records.map((record) => {
                const isPresent = attendance[record.student._id] ?? false
                return (
                  <div
                    key={record.student._id}
                    className={`flex items-center justify-between p-4 rounded-xl border-2 transition-all cursor-pointer ${
                      isPresent ? 'border-green-200 bg-green-50' : 'border-gray-100 hover:border-gray-200 bg-white'
                    }`}
                    onClick={() => toggleAttendance(record.student._id)}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm ${
                        isPresent ? 'bg-green-600 text-white' : 'bg-gray-200 text-gray-500'
                      }`}>
                        {record.student.name?.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="font-medium text-gray-800">{record.student.name}</p>
                        <p className="text-xs text-gray-400">{record.student.email} · {record.student.studentId}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={`text-sm font-medium ${isPresent ? 'text-green-600' : 'text-gray-400'}`}>
                        {isPresent ? 'Present' : 'Absent'}
                      </span>
                      <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${
                        isPresent ? 'bg-green-600 border-green-600' : 'border-gray-300'
                      }`}>
                        {isPresent && <CheckCircle size={14} className="text-white" />}
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}

          <button
            onClick={saveAttendance}
            disabled={saving || loading}
            className="btn-primary w-full flex items-center justify-center gap-2"
          >
            {saving ? <><Loader2 size={16} className="animate-spin" />Saving...</> : 'Save Attendance'}
          </button>
        </div>
      )}

      {/* QR Scanner */}
      {tab === 'scanner' && (
        <div className="max-w-lg mx-auto">
          <div className="card">
            <div className="mb-4">
              <h2 className="text-base font-semibold text-gray-800">QR Code Scanner</h2>
              <p className="text-xs text-gray-400 mt-0.5">
                Scan student QR codes to mark attendance for {format(new Date(date + 'T00:00:00'), 'dd/MM/yyyy')}
              </p>
            </div>

            <QRScanner
              onScan={handleQRScan}
              onError={(msg) => toast.error(msg)}
            />

            {/* Scan Result */}
            {scanResult && (
              <div className={`mt-4 p-4 rounded-xl border-2 ${
                scanResult.success && !scanResult.alreadyMarked
                  ? 'border-green-200 bg-green-50'
                  : scanResult.alreadyMarked
                  ? 'border-yellow-200 bg-yellow-50'
                  : 'border-red-200 bg-red-50'
              }`}>
                {scanResult.success ? (
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                      scanResult.alreadyMarked ? 'bg-yellow-100' : 'bg-green-100'
                    }`}>
                      <CheckCircle size={20} className={scanResult.alreadyMarked ? 'text-yellow-600' : 'text-green-600'} />
                    </div>
                    <div>
                      <p className="font-semibold text-gray-800">{scanResult.student?.name}</p>
                      <p className="text-xs text-gray-500">{scanResult.student?.studentId} · {scanResult.student?.email}</p>
                      <p className={`text-xs font-medium mt-0.5 ${scanResult.alreadyMarked ? 'text-yellow-600' : 'text-green-600'}`}>
                        {scanResult.alreadyMarked ? '⚠ Already marked present' : '✓ Marked present successfully'}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center gap-3">
                    <XCircle size={20} className="text-red-500" />
                    <p className="text-red-600 font-medium">{scanResult.message}</p>
                  </div>
                )}
              </div>
            )}

            {/* Recent Scans */}
            <div className="mt-4 pt-4 border-t border-gray-100">
              <p className="text-xs font-medium text-gray-500 mb-2">Today's attendance: {presentCount} present</p>
              <div className="flex flex-wrap gap-2">
                {records.filter(r => attendance[r.student._id]).slice(0, 8).map(r => (
                  <span key={r.student._id} className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full">
                    {r.student.name.split(' ')[0]}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Attendance
