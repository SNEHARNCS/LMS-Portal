import { useState, useEffect } from 'react'
import { getNotifications, markAllRead, deleteNotification, sendNotification } from '../../../services/notificationService'
import Modal from '../../../components/ui/Modal'
import toast from 'react-hot-toast'
import { Bell, Send, Trash2, CheckCheck, Loader2, Users, User } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'

const Notifications = () => {
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(true)
  const [showSend, setShowSend] = useState(false)
  const [sending, setSending] = useState(false)
  const [form, setForm] = useState({ title: '', message: '', sendToAll: true, userIds: [] })

  useEffect(() => {
    getNotifications()
      .then(setNotifications)
      .catch(() => toast.error('Failed to load'))
      .finally(() => setLoading(false))
  }, [])

  const handleMarkAllRead = async () => {
    try {
      await markAllRead()
      setNotifications(prev => prev.map(n => ({ ...n, read: true })))
      toast.success('All marked as read')
    } catch { toast.error('Failed') }
  }

  const handleDelete = async (id) => {
    try {
      await deleteNotification(id)
      setNotifications(prev => prev.filter(n => n._id !== id))
    } catch { toast.error('Failed to delete') }
  }

  const handleSend = async (e) => {
    e.preventDefault()
    setSending(true)
    try {
      await sendNotification(form)
      toast.success('Notification sent!')
      setShowSend(false)
      setForm({ title: '', message: '', sendToAll: true, userIds: [] })
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send')
    } finally { setSending(false) }
  }

  const unread = notifications.filter(n => !n.read).length

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Notifications</h1>
          <p className="text-sm text-gray-400 mt-0.5">{unread} unread notifications</p>
        </div>
        <div className="flex gap-2">
          {unread > 0 && (
            <button onClick={handleMarkAllRead} className="btn-secondary flex items-center gap-2">
              <CheckCheck size={16} /> Mark All Read
            </button>
          )}
          <button onClick={() => setShowSend(true)} className="btn-primary flex items-center gap-2">
            <Send size={16} /> Send Notification
          </button>
        </div>
      </div>

      <div className="card">
        {loading ? (
          <div className="flex justify-center py-12"><Loader2 className="animate-spin text-green-600" size={28} /></div>
        ) : notifications.length === 0 ? (
          <div className="text-center py-16">
            <Bell size={48} className="mx-auto text-gray-200 mb-3" />
            <p className="text-gray-400">No notifications yet</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-50">
            {notifications.map(n => (
              <div key={n._id} className={`flex items-start gap-4 py-4 ${!n.read ? 'bg-blue-50/30' : ''}`}>
                <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${!n.read ? 'bg-green-100' : 'bg-gray-100'}`}>
                  <Bell size={18} className={!n.read ? 'text-green-600' : 'text-gray-400'} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className={`text-sm font-medium ${!n.read ? 'text-gray-900' : 'text-gray-700'}`}>{n.title}</p>
                      <p className="text-sm text-gray-500 mt-0.5">{n.message}</p>
                      <p className="text-xs text-gray-400 mt-1">{formatDistanceToNow(new Date(n.createdAt), { addSuffix: true })}</p>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0 ml-3">
                      {!n.read && <span className="w-2 h-2 bg-green-500 rounded-full" />}
                      <button onClick={() => handleDelete(n._id)} className="p-1.5 hover:bg-red-50 rounded-lg text-red-400 transition-colors">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Send Notification Modal */}
      <Modal open={showSend} onClose={() => setShowSend(false)} title="Send Notification">
        <form onSubmit={handleSend} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">Title *</label>
            <input
              value={form.title}
              onChange={e => setForm(p => ({ ...p, title: e.target.value }))}
              className="input-field"
              placeholder="Notification title"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">Message *</label>
            <textarea
              value={form.message}
              onChange={e => setForm(p => ({ ...p, message: e.target.value }))}
              className="input-field"
              rows={4}
              placeholder="Write your message..."
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-2">Recipients</label>
            <div className="flex gap-3">
              <label className={`flex-1 flex items-center gap-3 p-3 rounded-xl border-2 cursor-pointer transition-all ${form.sendToAll ? 'border-green-500 bg-green-50' : 'border-gray-100'}`}>
                <input type="radio" checked={form.sendToAll} onChange={() => setForm(p => ({ ...p, sendToAll: true }))} className="hidden" />
                <Users size={18} className={form.sendToAll ? 'text-green-600' : 'text-gray-400'} />
                <div>
                  <p className="text-sm font-medium text-gray-800">All Students</p>
                  <p className="text-xs text-gray-400">Send to everyone</p>
                </div>
              </label>
              <label className={`flex-1 flex items-center gap-3 p-3 rounded-xl border-2 cursor-pointer transition-all ${!form.sendToAll ? 'border-green-500 bg-green-50' : 'border-gray-100'}`}>
                <input type="radio" checked={!form.sendToAll} onChange={() => setForm(p => ({ ...p, sendToAll: false }))} className="hidden" />
                <User size={18} className={!form.sendToAll ? 'text-green-600' : 'text-gray-400'} />
                <div>
                  <p className="text-sm font-medium text-gray-800">Specific Students</p>
                  <p className="text-xs text-gray-400">Choose recipients</p>
                </div>
              </label>
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => setShowSend(false)} className="btn-secondary flex-1">Cancel</button>
            <button type="submit" disabled={sending} className="btn-primary flex-1 flex items-center justify-center gap-2">
              {sending ? <><Loader2 size={16} className="animate-spin" />Sending...</> : <><Send size={16} />Send</>}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}

export default Notifications
