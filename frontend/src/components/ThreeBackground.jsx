import React, { useEffect, useRef } from 'react'
import * as THREE from 'three'

/**
 * Animated Three.js background:
 * - 1200 coloured particles (blue / purple / green)
 * - Faint grid lines in the background plane
 * - Particles drift slowly and rotate gently
 */
export default function ThreeBackground() {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    // Renderer
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5))
    renderer.setSize(window.innerWidth, window.innerHeight)

    // Scene & camera
    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000)
    camera.position.z = 30

    // ── Particle system ────────────────────────────────────────────────────
    const N = 1200
    const positions = new Float32Array(N * 3)
    const colors = new Float32Array(N * 3)
    const velocities = []

    const PALETTE = [
      [0, 0.83, 1],       // cyan-blue
      [0.66, 0.33, 0.97], // purple
      [0, 1, 0.53],       // green
    ]

    for (let i = 0; i < N; i++) {
      positions[i * 3]     = (Math.random() - 0.5) * 80
      positions[i * 3 + 1] = (Math.random() - 0.5) * 60
      positions[i * 3 + 2] = (Math.random() - 0.5) * 40

      const [r, g, b] = PALETTE[Math.floor(Math.random() * PALETTE.length)]
      colors[i * 3]     = r
      colors[i * 3 + 1] = g
      colors[i * 3 + 2] = b

      velocities.push({
        x: (Math.random() - 0.5) * 0.008,
        y: (Math.random() - 0.5) * 0.008,
        z: (Math.random() - 0.5) * 0.004,
      })
    }

    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3))

    const mat = new THREE.PointsMaterial({
      size: 0.15,
      vertexColors: true,
      transparent: true,
      opacity: 0.75,
    })

    const points = new THREE.Points(geo, mat)
    scene.add(points)

    // ── Grid lines ──────────────────────────────────────────────────────────
    const lineMat = new THREE.LineBasicMaterial({
      color: 0x001a2e,
      transparent: true,
      opacity: 0.25,
    })

    for (let i = -20; i <= 20; i += 5) {
      const hGeo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(-40, i, -10),
        new THREE.Vector3(40, i, -10),
      ])
      const vGeo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(i, -30, -10),
        new THREE.Vector3(i, 30, -10),
      ])
      scene.add(new THREE.Line(hGeo, lineMat))
      scene.add(new THREE.Line(vGeo, lineMat))
    }

    // ── Animation loop ──────────────────────────────────────────────────────
    let animId
    let t = 0

    const animate = () => {
      animId = requestAnimationFrame(animate)
      t += 0.001

      const pos = geo.attributes.position.array
      for (let i = 0; i < N; i++) {
        pos[i * 3]     += velocities[i].x
        pos[i * 3 + 1] += velocities[i].y
        // Wrap around bounds
        if (pos[i * 3] > 40)  pos[i * 3] = -40
        if (pos[i * 3] < -40) pos[i * 3] = 40
        if (pos[i * 3 + 1] > 30)  pos[i * 3 + 1] = -30
        if (pos[i * 3 + 1] < -30) pos[i * 3 + 1] = 30
      }
      geo.attributes.position.needsUpdate = true

      points.rotation.y = Math.sin(t * 0.3) * 0.1
      points.rotation.x = Math.cos(t * 0.2) * 0.05

      renderer.render(scene, camera)
    }

    animate()

    // ── Resize handler ──────────────────────────────────────────────────────
    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight
      camera.updateProjectionMatrix()
      renderer.setSize(window.innerWidth, window.innerHeight)
    }
    window.addEventListener('resize', onResize)

    return () => {
      cancelAnimationFrame(animId)
      window.removeEventListener('resize', onResize)
      renderer.dispose()
      geo.dispose()
      mat.dispose()
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        zIndex: 0,
        opacity: 0.7,
        pointerEvents: 'none',
      }}
    />
  )
}
