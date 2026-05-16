import { useState, useEffect } from 'react'
import { getMyAttendance, generateQR } from '../../../services/attendanceService'
import Modal from '../../../components/ui/Modal'
import toast from 'react-hot-toast'
import { QrCode, CheckCircle, XCircle, Minus, Loader2, TrendingUp } from 'lucide-react'

const StudentAttendance = () => {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [qrData, setQrData] = useState(null)
  const [showQR, setShowQR] = useState(false)
  const [loadingQR, setLoadingQR] = useState(false)

  useEffect(() => {
    getMyAttendance()
      .then(setData)
      .catch(() => toast.error('Failed to load attendance'))
      .finally(() => setLoading(false))
  }, [])

  const handleShowQR = async () => {
    setLoadingQR(true)
    try {
      const qr = await generateQR()
      setQrData(qr)
      setShowQR(true)
    } catch { toast.error('Failed to generate QR') }
    finally { setLoadingQR(false) }
  }

  if (loading) return (
    <div className="flex justify-center py-12"><Loader2 className="animate-spin text-green-600" size={28} /></div>
  )

  const statCards = [
    { label: 'Total Classes', value: data?.total || 0, color: 'bg-blue-500' },
    { label: 'Present', value: data?.present || 0, color: 'bg-green-500' },
    { label: 'Absent', value: data?.absent || 0, color: 'bg-red-500' },
    { label: 'Attendance %', value: `${data?.percentage || 0}%`, color: 'bg-purple-500' },
  ]

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">My Attendance</h1>
          <p className="text-sm text-gray-400 mt-0.5">Track your attendance records</p>
        </div>
        <button
          onClick={handleShowQR}
          disabled={loadingQR}
          className="btn-primary flex items-center gap-2"
        >
          {loadingQR ? <Loader2 size={16} className="animate-spin" /> : <QrCode size={16} />}
          Show Attendance Code
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4">
        {statCards.map(({ label, value, color }) => (
          <div key={label} className="stat-card">
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-500">{label}</p>
              <div className={`p-2 rounded-lg ${color}`}><TrendingUp size={14} className="text-white" /></div>
            </div>
            <p className="text-3xl font-bold text-gray-800">{value}</p>
          </div>
        ))}
      </div>

      {/* Weekly View */}
      <div className="card">
        <h2 className="text-base font-semibold text-gray-800 mb-4">This Week</h2>
        <div className="grid grid-cols-7 gap-3">
          {data?.weekDays?.map((day) => (
            <div key={day.date} className="text-center">
              <p className="text-xs font-medium text-gray-500 mb-2">{day.day}</p>
              <div className={`w-10 h-10 mx-auto rounded-full flex items-center justify-center ${
                day.present === true ? 'bg-green-100' :
                day.present === false ? 'bg-red-100' : 'bg-gray-100'
              }`}>
                {day.present === true ? <CheckCircle size={18} className="text-green-600" /> :
                 day.present === false ? <XCircle size={18} className="text-red-500" /> :
                 <Minus size={18} className="text-gray-300" />}
              </div>
              <p className="text-xs mt-1 text-gray-400">
                {day.present === true ? 'P' : day.present === false ? 'A' : '-'}
              </p>
            </div>
          ))}
        </div>
        <p className="text-sm text-gray-500 mt-4">
          Present: {data?.weekDays?.filter(d => d.present === true).length || 0} days &nbsp;·&nbsp;
          Absent: {data?.weekDays?.filter(d => d.present === false).length || 0} days
        </p>
      </div>

      {/* Attendance History */}
      <div className="card">
        <h2 className="text-base font-semibold text-gray-800 mb-4">Attendance History</h2>
        {!data?.records?.length ? (
          <p className="text-center text-gray-400 py-8">No attendance records yet</p>
        ) : (
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {data.records.map((record) => (
              <div key={record._id} className="flex items-center justify-between p-3 rounded-lg bg-gray-50">
                <div className="flex items-center gap-3">
                  {record.present
                    ? <CheckCircle size={16} className="text-green-500" />
                    : <XCircle size={16} className="text-red-400" />
                  }
                  <span className="text-sm text-gray-700">{record.date}</span>
                </div>
                <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${
                  record.present ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                }`}>
                  {record.present ? 'Present' : 'Absent'}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* QR Code Modal */}
      <Modal open={showQR} onClose={() => setShowQR(false)} title="Today's Attendance Code" size="sm">
        <div className="text-center">
          <p className="text-sm text-gray-500 mb-6">Show this code to your instructor to mark your attendance</p>
          {qrData?.qrCode && (
            <div className="inline-block p-4 bg-white border-2 border-gray-200 rounded-2xl shadow-inner mb-4">
              <img src={qrData.qrCode} alt="QR Code" className="w-52 h-52" />
            </div>
          )}
          <p className="text-sm text-gray-500 mb-1">Your instructor will scan this QR code to mark your attendance</p>
          <p className="text-xs text-gray-400 mb-1">Student ID: <span className="font-mono font-bold text-gray-600">{qrData?.studentId}</span></p>
          <p className="text-xs text-gray-400 mb-6">Valid for: <span className="font-medium text-gray-600">{qrData?.date}</span></p>
          <button onClick={() => setShowQR(false)} className="btn-secondary w-full">Close</button>
        </div>
      </Modal>
    </div>
  )
}

export default StudentAttendance
