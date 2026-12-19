
import type { CSSProperties } from 'react'

const colors = [
  '#FFFFFF',
  '#B9E3FF',
  '#83CFFF',
  '#DCE7F5',
  '#F5DDA0',
]

const shapes = ['❄', '❅', '❆']

function random(n: number) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453
  return x - Math.floor(x)
}

const snowflakes = Array.from(
  { length: 48 },
  (_, i) => ({
    left: random(i * 7 + 1) * 100,
    top: random(i * 7 + 2) * 100,
    size: 7 + random(i * 7 + 3) * 17,
    duration: 8 + random(i * 7 + 4) * 14,
    delay: -random(i * 7 + 5) * 20,
    opacity: 0.2 + random(i * 7 + 6) * 0.55,
    drift: 12 + random(i * 7 + 7) * 35,
    color: colors[i % colors.length],
    shape: shapes[i % shapes.length],
  })
)

export default function Snowflakes() {
  return (
    <div
      className="katie-snowflakes"
      aria-hidden="true"
    >
      <style>{`

        .katie-snowflakes {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          overflow: hidden;
          pointer-events: none;
          z-index: 2;
        }

        .katie-snowflake {
          position: absolute;

          font-family:
            "Segoe UI Symbol",
            Arial,
            sans-serif;

          line-height: 1;
          user-select: none;

          text-shadow:
            0 0 8px currentColor,
            0 0 16px currentColor;

          animation-name: katieSnowFloat;
          animation-timing-function: ease-in-out;
          animation-iteration-count: infinite;

          will-change: transform;
        }

        @keyframes katieSnowFloat {
          0%, 100% {
            transform:
              translate3d(0, 0, 0)
              rotate(0deg);
          }

          50% {
            transform:
              translate3d(var(--drift), -35px, 0)
              rotate(180deg);
          }
        }

        @media (max-width: 600px) {
          .katie-snowflake:nth-of-type(n + 29) {
            display: none;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .katie-snowflake {
            animation: none;
          }
        }

      `}</style>

      {snowflakes.map((flake, i) => (
        <span
          key={i}
          className="katie-snowflake"
          style={{
            left: `${flake.left}%`,
            top: `${flake.top}%`,
            fontSize: `${flake.size}px`,
            color: flake.color,
            opacity: flake.opacity,
            animationDuration: `${flake.duration}s`,
            animationDelay: `${flake.delay}s`,
            '--drift': `${flake.drift}px`,
          } as CSSProperties}
        >
          {flake.shape + '\uFE0E'}
        </span>
      ))}

    </div>
  )
}
