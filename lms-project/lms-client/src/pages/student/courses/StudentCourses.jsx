import { useState, useEffect } from 'react'
import { getCourses } from '../../../services/courseService'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { BookOpen, Clock, IndianRupee, PlayCircle, Loader2, Video } from 'lucide-react'

const StatusBadge = ({ status }) => (
  <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
    status === 'ACTIVE' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
  }`}>{status}</span>
)

const StudentCourses = () => {
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState(null)
  const [activeVideo, setActiveVideo] = useState(null)
  const navigate = useNavigate()

  useEffect(() => {
    getCourses()
      .then(data => {
        setCourses(data)
        if (data.length > 0) setSelected(data[0])
      })
      .catch(() => toast.error('Failed to load courses'))
      .finally(() => setLoading(false))
  }, [])

  const getEmbedUrl = (video) => {
    if (!video) return null
    if (video.source === 'youtube') {
      const match = video.url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\n?#]+)/)
      return match ? `https://www.youtube.com/embed/${match[1]}?autoplay=1` : null
    }
    const match = video.url.match(/\/d\/([^/]+)/)
    return match ? `https://drive.google.com/file/d/${match[1]}/preview` : null
  }

  if (loading) return (
    <div className="flex justify-center py-12"><Loader2 className="animate-spin text-green-600" size={28} /></div>
  )

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">My Courses</h1>
        <p className="text-sm text-gray-400 mt-0.5">Continue where you left off</p>
      </div>

      {courses.length === 0 ? (
        <div className="card text-center py-16">
          <BookOpen size={48} className="mx-auto text-gray-200 mb-3" />
          <p className="text-gray-500 font-medium">No courses enrolled yet</p>
          <p className="text-sm text-gray-400 mt-1">Contact your admin to enroll in courses</p>
        </div>
      ) : (
        <div className="grid grid-cols-4 gap-4 h-[calc(100vh-200px)]">
          {/* Course List Sidebar */}
          <div className="card flex flex-col overflow-hidden">
            <h2 className="text-sm font-semibold text-gray-700 mb-3">All Courses ({courses.length})</h2>
            <div className="flex-1 overflow-y-auto space-y-2">
              {courses.map(course => (
                <div
                  key={course._id}
                  onClick={() => { setSelected(course); setActiveVideo(null) }}
                  className={`p-3 rounded-xl cursor-pointer transition-all border-2 ${
                    selected?._id === course._id
                      ? 'border-green-500 bg-green-50'
                      : 'border-gray-100 hover:border-gray-200'
                  }`}
                >
                  <div className="flex items-start gap-2">
                    <div className="w-8 h-8 bg-green-600 rounded-lg flex items-center justify-center flex-shrink-0">
                      <BookOpen size={14} className="text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-gray-800 truncate">{course.title}</p>
                      <p className="text-xs text-gray-400">{course.category}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-xs text-gray-400 flex items-center gap-0.5">
                          <Clock size={11} /> {course.duration}
                        </span>
                        <span className="text-xs text-gray-400">{course.videos?.length || 0} videos</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Course Detail */}
          <div className="col-span-3 flex flex-col gap-4 overflow-hidden">
            {selected && (
              <>
                {/* Video Player */}
                <div className="card flex-shrink-0">
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <h2 className="text-lg font-bold text-gray-800">{selected.title}</h2>
                      <div className="flex items-center gap-3 mt-1">
                        <span className="text-xs text-gray-500 flex items-center gap-1">
                          <Clock size={12} /> {selected.duration}
                        </span>
                        <span className="text-xs text-gray-500 flex items-center gap-1">
                          <IndianRupee size={12} />{selected.price?.toLocaleString()}
                        </span>
                        <StatusBadge status={selected.status} />
                      </div>
                    </div>
                    {selected.description && (
                      <p className="text-sm text-gray-400 max-w-sm text-right">{selected.description}</p>
                    )}
                  </div>

                  {/* Active Video Player */}
                  {activeVideo ? (
                    <div className="rounded-xl overflow-hidden bg-black">
                      <iframe
                        src={getEmbedUrl(activeVideo)}
                        className="w-full h-72"
                        allowFullScreen
                        title={activeVideo.title}
                        allow="autoplay; encrypted-media"
                      />
                      <div className="bg-gray-900 px-4 py-2 flex items-center justify-between">
                        <p className="text-white text-sm font-medium">{activeVideo.title}</p>
                        <button onClick={() => setActiveVideo(null)} className="text-gray-400 text-xs hover:text-white">Close</button>
                      </div>
                    </div>
                  ) : (
                    <div className="h-48 bg-gradient-to-br from-slate-800 to-slate-900 rounded-xl flex items-center justify-center">
                      <div className="text-center text-white">
                        <PlayCircle size={48} className="mx-auto mb-2 opacity-50" />
                        <p className="text-sm opacity-60">Select a video to start learning</p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Video List */}
                <div className="card flex-1 overflow-hidden flex flex-col">
                  <div className="flex items-center gap-2 mb-3">
                    <Video size={16} className="text-green-600" />
                    <h3 className="text-sm font-semibold text-gray-800">
                      Course Videos ({selected.videos?.length || 0})
                    </h3>
                  </div>
                  <div className="flex-1 overflow-y-auto space-y-2">
                    {!selected.videos?.length ? (
                      <div className="text-center py-8 text-gray-400">
                        <Video size={32} className="mx-auto mb-2 opacity-30" />
                        <p className="text-sm">No videos uploaded yet</p>
                      </div>
                    ) : selected.videos.map((video, i) => (
                      <div
                        key={video._id}
                        onClick={() => setActiveVideo(video)}
                        className={`flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-all ${
                          activeVideo?._id === video._id
                            ? 'bg-green-50 border-2 border-green-300'
                            : 'hover:bg-gray-50 border-2 border-transparent'
                        }`}
                      >
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                          activeVideo?._id === video._id ? 'bg-green-600' : 'bg-gray-200'
                        }`}>
                          {activeVideo?._id === video._id
                            ? <PlayCircle size={16} className="text-white" />
                            : <span className="text-xs font-bold text-gray-600">{i + 1}</span>
                          }
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-800 truncate">{video.title}</p>
                          <p className="text-xs text-gray-400 capitalize">{video.source.replace('_', ' ')}</p>
                        </div>
                        <PlayCircle size={16} className={activeVideo?._id === video._id ? 'text-green-600' : 'text-gray-300'} />
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default StudentCourses
