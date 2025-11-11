import { useEffect, useRef } from 'react'
import QRCodeLib from 'qrcode'

interface QRCodeProps {
  value: string
  size?: number
  level?: 'L' | 'M' | 'Q' | 'H'
}

export const QRCode: React.FC<QRCodeProps> = ({ value, size = 128, level = 'M' }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    if (canvasRef.current && value) {
      QRCodeLib.toCanvas(canvasRef.current, value, {
        width: size,
        margin: 1,
        errorCorrectionLevel: level,
      }).catch(err => console.error('QRCode generation error:', err))
    }
  }, [value, size, level])

  return <canvas ref={canvasRef} />
}

export default QRCode
