import { useState } from 'react'
import Modal from '../../../components/ui/Modal'
import { addVideo, deleteVideo } from '../../../services/courseService'
import toast from 'react-hot-toast'
import { Loader2, Trash2, Play, HardDrive } from 'lucide-react'

const getYoutubeId = (url) => {
  const match = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\n?#]+)/)
  return match ? match[1] : null
}

const getGoogleDriveId = (url) => {
  const match = url.match(/\/d\/([^/]+)/)
  return match ? match[1] : null
}

const UploadVideoModal = ({ open, onClose, course, onSuccess }) => {
  const [form, setForm] = useState({ title: '', source: 'youtube', url: '' })
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.title || !form.url) return toast.error('Title and URL are required')
    setLoading(true)
    try {
      await addVideo(course._id, form)
      toast.success('Video added!')
      onSuccess()
      setForm({ title: '', source: 'youtube', url: '' })
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add video')
    } finally { setLoading(false) }
  }

  const handleDeleteVideo = async (videoId) => {
    if (!window.confirm('Delete this video?')) return
    try {
      await deleteVideo(course._id, videoId)
      toast.success('Video deleted')
      onSuccess()
    } catch { toast.error('Failed to delete video') }
  }

  const getEmbedUrl = (video) => {
    if (video.source === 'youtube') {
      const id = getYoutubeId(video.url)
      return id ? `https://www.youtube.com/embed/${id}` : null
    }
    const id = getGoogleDriveId(video.url)
    return id ? `https://drive.google.com/file/d/${id}/preview` : null
  }

  return (
    <Modal open={open} onClose={onClose} title={course?.title} size="xl">
      <div className="grid grid-cols-2 gap-8">
        {/* Upload Form */}
        <div>
          <h3 className="text-base font-semibold text-gray-800 mb-1">Upload New Video</h3>
          <p className="text-xs text-gray-400 mb-4">Add a new video to this course</p>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Video Title</label>
              <input value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))} className="input-field" placeholder="Enter video title" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Video Source</label>
              <select value={form.source} onChange={e => setForm(p => ({ ...p, source: e.target.value, url: '' }))} className="input-field">
                <option value="youtube">YouTube</option>
                <option value="google_drive">Google Drive</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">
                {form.source === 'youtube' ? 'YouTube Link' : 'Google Drive Link'}
              </label>
              <input
                value={form.url}
                onChange={e => setForm(p => ({ ...p, url: e.target.value }))}
                className="input-field"
                placeholder={form.source === 'youtube' ? 'https://youtube.com/watch?v=...' : 'https://drive.google.com/file/d/.../view'}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Serial Number</label>
              <p className="input-field bg-gray-50 text-gray-400">{(course?.videos?.length || 0) + 1} (auto)</p>
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2">
              {loading ? <><Loader2 size={16} className="animate-spin" />Uploading...</> : 'Upload'}
            </button>
          </form>
        </div>

        {/* Video List */}
        <div>
          <h3 className="text-base font-semibold text-gray-800 mb-1">Video List</h3>
          <p className="text-xs text-gray-400 mb-4">{course?.videos?.length || 0} videos in this course</p>
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {!course?.videos?.length ? (
              <p className="text-sm text-gray-400 text-center py-8">No videos yet</p>
            ) : course.videos.map((video) => {
              const embedUrl = getEmbedUrl(video)
              return (
                <div key={video._id} className="border border-gray-100 rounded-xl overflow-hidden">
                  {embedUrl ? (
                    <iframe src={embedUrl} className="w-full h-32" allowFullScreen title={video.title} />
                  ) : (
                    <div className="w-full h-32 bg-gray-100 flex items-center justify-center">
                      <p className="text-xs text-gray-400">Preview unavailable</p>
                    </div>
                  )}
                  <div className="p-3 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      {video.source === 'youtube' ? <Play size={14} className="text-red-500" /> : <HardDrive size={14} className="text-blue-500" />}
                      <span className="text-sm font-medium text-gray-700 truncate max-w-[140px]">{video.title}</span>
                      <span className="text-xs text-gray-400">#{video.serialNumber}</span>
                    </div>
                    <button onClick={() => handleDeleteVideo(video._id)} className="p-1.5 hover:bg-red-50 rounded-lg text-red-400 transition-colors">
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </Modal>
  )
}

export default UploadVideoModal