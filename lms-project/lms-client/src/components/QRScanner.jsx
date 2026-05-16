import { useEffect, useRef, useState } from 'react'
import { Html5Qrcode } from 'html5-qrcode'
import { Camera, StopCircle } from 'lucide-react'

const QRScanner = ({ onScan, onError }) => {
  const scannerRef = useRef(null)
  const [scanning, setScanning] = useState(false)
  const [scanner, setScanner] = useState(null)

  const startScanning = async () => {
    try {
      const html5QrCode = new Html5Qrcode('qr-reader')
      setScanner(html5QrCode)
      setScanning(true)

      await html5QrCode.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 250, height: 250 } },
        (decodedText) => {
          onScan(decodedText)
          stopScanning(html5QrCode)
        },
        () => {} // ignore scan errors
      )
    } catch (err) {
      setScanning(false)
      onError?.(err.message || 'Camera access denied')
    }
  }

  const stopScanning = async (sc = scanner) => {
    if (sc) {
      try {
        await sc.stop()
        sc.clear()
      } catch {}
    }
    setScanning(false)
    setScanner(null)
  }

  useEffect(() => {
    return () => { if (scanner) stopScanning(scanner) }
  }, [scanner])

  return (
    <div className="space-y-4">
      <div id="qr-reader" className={`w-full rounded-xl overflow-hidden bg-gray-900 ${scanning ? 'min-h-[300px]' : 'min-h-[200px] flex items-center justify-center'}`}>
        {!scanning && (
          <div className="text-center text-gray-400">
            <Camera size={48} className="mx-auto mb-3 opacity-50" />
            <p className="text-sm">Camera preview will appear here</p>
          </div>
        )}
      </div>
      <div className="flex gap-3">
        {!scanning ? (
          <button onClick={startScanning} className="btn-primary flex-1 flex items-center justify-center gap-2">
            <Camera size={18} /> Start Scanning
          </button>
        ) : (
          <button onClick={() => stopScanning()} className="btn-secondary flex-1 flex items-center justify-center gap-2 border-red-200 text-red-600 hover:bg-red-50">
            <StopCircle size={18} /> Stop Scanning
          </button>
        )}
      </div>
    </div>
  )
}

export default QRScanner
