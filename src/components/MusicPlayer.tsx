
import { useRef, useState } from 'react'

export default function MusicPlayer() {
  const audioRef = useRef<HTMLAudioElement>(null)

  const [playing, setPlaying] = useState(false)
  const [volume, setVolume] = useState(0.65)
  const [status, setStatus] = useState('CLICK TO PLAY')
  const [error, setError] = useState('')
  const [showTest, setShowTest] = useState(false)

  const musicUrl =
    `${import.meta.env.BASE_URL}music/santa-tell-me.mp3`

  async function toggleMusic() {
    const audio = audioRef.current
    if (!audio) return

    setError('')

    if (!audio.paused) {
      audio.pause()
      return
    }

    setStatus('LOADING...')

    try {
      audio.muted = false
      audio.volume = volume
      await audio.play()
    } catch (err) {
      setStatus('PLAY FAILED')

      setError(
        err instanceof Error
          ? err.message
          : '音乐播放失败'
      )
    }
  }

  function changeVolume(value: number) {
    setVolume(value)

    if (audioRef.current) {
      audioRef.current.volume = value
    }
  }

  return (
    <aside className="katie-vinyl-v2">

      <style>{`

        .katie-vinyl-v2 {
          position: absolute;
          top: 24px;
          left: 24px;
          width: 170px;
          z-index: 1000;
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          pointer-events: auto;
          font-family: Georgia, serif;
        }

        .kv-wrapper {
          position: relative;
          width: 150px;
          height: 150px;
        }

        .katie-vinyl-v2 .kv-button {
          all: unset;
          position: relative;
          display: block;
          width: 140px;
          height: 140px;
          border-radius: 50%;
          cursor: pointer;
          pointer-events: auto;
        }

        .kv-disc {
          position: absolute;
          inset: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 50%;
          border: 1px solid #E9C77B;

          background:
            conic-gradient(
              from 35deg,
              transparent,
              #aacbff33,
              transparent 35%,
              transparent 55%,
              #aacbff22,
              transparent 85%
            ),
            repeating-radial-gradient(
              circle,
              #080C15 0px,
              #080C15 2px,
              #26364C 3px,
              #111827 4px
            );

          box-shadow:
            0 0 25px #83CFFF22,
            0 10px 25px #00000066;

          animation: katieRecordRotate
            8s linear infinite;

          animation-play-state: paused;
          pointer-events: none;
        }

        .kv-disc.kv-playing {
          animation-play-state: running;
        }

        @keyframes katieRecordRotate {
          to {
            transform: rotate(360deg);
          }
        }

        .kv-label {
          width: 60px;
          height: 60px;
          border-radius: 50%;
          background: radial-gradient(
            circle,
            #E4F3FF,
            #91B6DD
          );
          border: 2px solid #E9C77B;
          color: #193555;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          font-size: 8px;
          font-weight: bold;
          letter-spacing: 1px;
        }

        .kv-label small {
          font-size: 6px;
          margin-top: 20px;
        }

        .kv-play-icon {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          width: 30px;
          height: 30px;
          border-radius: 50%;
          border: 1px solid #E9C77B;
          background: #081429;
          color: #F5DDA0;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 13px;
          pointer-events: none;
        }

        .kv-tonearm {
          position: absolute;
          right: 0;
          top: 8px;
          height: 88px;
          width: 5px;
          border-radius: 4px;
          background: linear-gradient(
            90deg,
            #92733E,
            #FFF0BD,
            #BF9D59
          );
          transform-origin: top center;
          transform: rotate(-12deg);
          transition: transform 0.6s ease;
          pointer-events: none;
        }

        .kv-tonearm::before {
          content: '';
          position: absolute;
          top: -5px;
          left: -5px;
          width: 15px;
          height: 15px;
          border-radius: 50%;
          background: #C9A66B;
          border: 1px solid #F5DDA0;
        }

        .kv-tonearm.kv-playing {
          transform: rotate(28deg);
        }

        .kv-title {
          font-size: 13px;
          color: #F5DDA0;
          margin-top: 8px;
          line-height: 1.5;
        }

        .kv-artist {
          font-size: 11px;
          color: #B9CEE8;
          margin-top: 4px;
        }

        .kv-status {
          font-size: 9px;
          color: #83CFFF;
          margin-top: 8px;
          letter-spacing: 1px;
        }

        .kv-volume {
          width: 100px;
          margin-top: 12px;
          accent-color: #E9C77B;
          cursor: pointer;
        }

        .katie-vinyl-v2 .kv-test {
          all: unset;
          cursor: pointer;
          color: #91B6DD;
          font-size: 10px;
          margin-top: 12px;
        }

        .kv-error {
          font-size: 10px;
          color: #FFB6B6;
          overflow-wrap: anywhere;
          margin-top: 8px;
        }

        .kv-button:focus-visible {
          outline: 2px solid #E9C77B;
          outline-offset: 4px;
        }

        @media (max-width: 800px) {
          .katie-vinyl-v2 {
            top: 145px;
            left: 8px;
            width: 110px;
          }

          .kv-wrapper {
            width: 100px;
            height: 100px;
          }

          .katie-vinyl-v2 .kv-button {
            width: 95px;
            height: 95px;
          }

          .kv-label {
            width: 44px;
            height: 44px;
          }

          .kv-label small {
            display: none;
          }

          .kv-tonearm {
            height: 55px;
          }

          .kv-title {
            font-size: 10px;
          }

          .kv-volume {
            width: 75px;
          }
        }

      `}</style>

      <audio
        ref={audioRef}
        src={musicUrl}
        controls={showTest}
        loop
        preload="metadata"
        style={{
          display: showTest ? 'block' : 'none',
          width: '170px',
          height: '36px',
          marginBottom: '12px'
        }}
        onLoadedMetadata={(e) => {
          e.currentTarget.volume = volume
        }}
        onPlaying={() => {
          setPlaying(true)
          setStatus('NOW PLAYING ♫')
          setError('')
        }}
        onPause={() => {
          setPlaying(false)
          setStatus('CLICK TO PLAY')
        }}
        onVolumeChange={(e) => {
          setVolume(e.currentTarget.volume)
        }}
        onError={(e) => {
          setPlaying(false)

          const mediaError = e.currentTarget.error

          setError(
            mediaError
              ? `Error ${mediaError.code}: ${mediaError.message}`
              : '音频加载失败'
          )
        }}
      />

      <div className="kv-wrapper">

        <button
          type="button"
          className="kv-button"
          onClick={toggleMusic}
          aria-label={playing ? '暂停音乐' : '播放音乐'}
        >
          <span
            className={`kv-disc ${
              playing ? 'kv-playing' : ''
            }`}
          >
            <span className="kv-label">
              KATIE
              <small>CHRISTMAS</small>
            </span>
          </span>

          <span className="kv-play-icon">
            {playing ? 'Ⅱ' : '▶'}
          </span>
        </button>

        <div
          className={`kv-tonearm ${
            playing ? 'kv-playing' : ''
          }`}
        />

      </div>

      <div className="kv-title">
        Santa Tell Me
      </div>

      <div className="kv-artist">
        Ariana Grande
      </div>

      <div className="kv-status">
        {status}
      </div>

      <input
        className="kv-volume"
        type="range"
        min="0"
        max="1"
        step="0.01"
        value={volume}
        aria-label="音乐音量"
        onChange={(e) =>
          changeVolume(Number(e.target.value))
        }
      />

      <button
        type="button"
        className="kv-test"
        onClick={() => setShowTest(!showTest)}
      >
        {showTest ? '隐藏测试播放器' : '测试音乐'}
      </button>

      {error && (
        <div className="kv-error">
          {error}
        </div>
      )}

    </aside>
  )
}
