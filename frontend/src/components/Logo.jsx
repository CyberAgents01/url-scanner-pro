import React from 'react'
import { useNavigate } from 'react-router-dom'

export default function Logo({ size = 'medium', onClick }) {
  const navigate = useNavigate()
  
  const sizeConfig = {
    small: { hex: 20, text: '0.9rem', gap: 8 },
    medium: { hex: 24, text: '1.05rem', gap: 10 },
    large: { hex: 32, text: '1.3rem', gap: 12 }
  }

  const config = sizeConfig[size] || sizeConfig.medium

  const handleClick = () => {
    if (onClick) onClick()
    else navigate('/')
  }

  return (
    <div
      onClick={handleClick}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: config.gap,
        cursor: 'pointer',
        fontFamily: '"Russo One", sans-serif',
        fontSize: config.text,
        fontWeight: 900,
        letterSpacing: '1px',
        position: 'relative',
      }}
    >
      {/* Logo Container */}
      <div
        style={{
          position: 'relative',
          width: config.hex * 2.2,
          height: config.hex * 2,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {/* Hexagon Background */}
        <svg
          width={config.hex * 2.2}
          height={config.hex * 2}
          viewBox="0 0 44 40"
          style={{
            position: 'absolute',
            filter: 'drop-shadow(0 0 12px rgba(0,212,255,0.4))',
          }}
        >
          <defs>
            <linearGradient id="logoGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#00d4ff" stopOpacity="1" />
              <stop offset="50%" stopColor="#a855f7" stopOpacity="1" />
              <stop offset="100%" stopColor="#00d4ff" stopOpacity="1" />
            </linearGradient>
            <filter id="glow">
              <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
              <feMerge>
                <feMergeNode in="coloredBlur"/>
                <feMergeNode in="SourceGraphic"/>
              </feMerge>
            </filter>
          </defs>
          
          {/* Animated Hexagon Border */}
          <path
            d="M22 2 L38 11 L38 29 L22 38 L6 29 L6 11 Z"
            fill="none"
            stroke="url(#logoGradient)"
            strokeWidth="2"
            filter="url(#glow)"
            style={{
              animation: 'hexRotate 8s linear infinite',
              transformOrigin: 'center',
            }}
          />
          
          {/* Inner Hexagon */}
          <path
            d="M22 8 L32 14 L32 26 L22 32 L12 26 L12 14 Z"
            fill="url(#logoGradient)"
            opacity="0.1"
          />
          
          {/* Center Shield Icon */}
          <g
            transform="translate(22, 20)"
            style={{
              animation: 'pulse 2s ease-in-out infinite',
            }}
          >
            <path
              d="M0 -8 L6 -4 L6 4 L0 10 L-6 4 L-6 -4 Z"
              fill="#00d4ff"
              opacity="0.9"
            />
            <path
              d="M0 -5 L3 -3 L3 2 L0 5 L-3 2 L-3 -3 Z"
              fill="#050a0f"
            />
            <circle
              cx="0"
              cy="-1"
              r="1.5"
              fill="#00ff88"
              style={{
                animation: 'blink 1.5s ease-in-out infinite',
              }}
            />
          </g>
        </svg>
      </div>

      {/* Logo Text */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          lineHeight: '1.1',
        }}
      >
        <div
          style={{
            background: 'linear-gradient(135deg, #00d4ff 0%, #a855f7 50%, #00d4ff 100%)',
            backgroundSize: '200% 200%',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
            animation: 'gradientShift 3s ease-in-out infinite',
            fontWeight: 900,
          }}
        >
          URL SCANNER
        </div>
        <div
          style={{
            fontSize: '0.6em',
            color: 'rgba(168, 85, 247, 0.8)',
            letterSpacing: '3px',
            fontWeight: 400,
            textTransform: 'uppercase',
            marginTop: '2px',
          }}
        >
          PRO
        </div>
      </div>

      {/* CSS Animations */}
      <style>{`
        @keyframes hexRotate {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        
        @keyframes pulse {
          0%, 100% { 
            transform: scale(1);
            opacity: 0.9;
          }
          50% { 
            transform: scale(1.05);
            opacity: 1;
          }
        }
        
        @keyframes gradientShift {
          0%, 100% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
        }
        
        @keyframes blink {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.3; }
        }
      `}</style>
    </div>
  )
}
