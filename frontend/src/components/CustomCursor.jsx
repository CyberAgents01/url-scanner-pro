import React, { useEffect, useRef } from 'react'

/**
 * Smooth lagging custom cursor with a dot and ring.
 * The ring interpolates towards the real mouse position each frame.
 */
export default function CustomCursor() {
  const ringRef = useRef(null)
  const dotRef  = useRef(null)

  useEffect(() => {
    let mx = 0, my = 0
    let cx = 0, cy = 0
    let animId

    const onMove = (e) => {
      mx = e.clientX
      my = e.clientY
      if (dotRef.current) {
        dotRef.current.style.left = mx + 'px'
        dotRef.current.style.top  = my + 'px'
      }
    }

    const onDown = () => ringRef.current?.classList.add('clicking')
    const onUp   = () => ringRef.current?.classList.remove('clicking')

    document.addEventListener('mousemove', onMove)
    document.addEventListener('mousedown', onDown)
    document.addEventListener('mouseup', onUp)

    const loop = () => {
      animId = requestAnimationFrame(loop)
      cx += (mx - cx) * 0.12
      cy += (my - cy) * 0.12
      if (ringRef.current) {
        ringRef.current.style.left = cx + 'px'
        ringRef.current.style.top  = cy + 'px'
      }
    }
    loop()

    return () => {
      cancelAnimationFrame(animId)
      document.removeEventListener('mousemove', onMove)
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('mouseup', onUp)
    }
  }, [])

  return (
    <>
      {/* Outer ring — lags behind */}
      <div
        ref={ringRef}
        style={{
          position: 'fixed',
          width: 22,
          height: 22,
          border: '1.5px solid #00d4ff',
          borderRadius: '50%',
          pointerEvents: 'none',
          zIndex: 9999,
          transform: 'translate(-50%, -50%)',
          transition: 'border-color 0.2s',
          mixBlendMode: 'screen',
        }}
        className="cursor-ring"
      />
      {/* Dot — snaps to exact mouse position */}
      <div
        ref={dotRef}
        style={{
          position: 'fixed',
          width: 4,
          height: 4,
          background: '#00d4ff',
          borderRadius: '50%',
          pointerEvents: 'none',
          zIndex: 9999,
          transform: 'translate(-50%, -50%)',
        }}
      />
      <style>{`
        .cursor-ring.clicking {
          transform: translate(-50%, -50%) scale(0.6);
          border-color: #a855f7 !important;
        }
      `}</style>
    </>
  )
}
