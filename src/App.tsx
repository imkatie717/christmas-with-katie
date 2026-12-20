
import { Suspense } from 'react'
import { useMemo, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import {
  OrbitControls,
  Stars,
  Environment,
} from '@react-three/drei'
import { EffectComposer, Bloom } from '@react-three/postprocessing'
import * as THREE from 'three'
import Ornaments from './components/Ornaments'
import MusicPlayer from './components/MusicPlayer'
import Snowflakes from './components/Snowflakes'
import WishBubbles from './components/WishBubbles'
type TreeState = 'FORMED' | 'CHAOS'

function Foliage({ state }: { state: TreeState }) {
  const material = useRef<THREE.ShaderMaterial>(null!)

  const geometry = useMemo(() => {
    const count = 16000
    const target = new Float32Array(count * 3)
    const chaos = new Float32Array(count * 3)
    const colors = new Float32Array(count * 3)
    const sizes = new Float32Array(count)

    const palette = [
      '#2455CF',
      '#83CFFF',
      '#4169E1',
      '#DCE7F5',
      '#E9C77B',
    ].map(c => new THREE.Color(c))

    for (let i = 0; i < count; i++) {
      const h = Math.random()
      const angle = Math.random() * Math.PI * 2
      const radius = (1 - h) * 3.4 *
        Math.sqrt(Math.random())

      target[i * 3] = Math.cos(angle) * radius
      target[i * 3 + 1] = h * 8 - 4
      target[i * 3 + 2] = Math.sin(angle) * radius

      const u = Math.random() * 2 - 1
      const phi = Math.random() * Math.PI * 2
      const r = Math.cbrt(Math.random()) * 6
      const s = Math.sqrt(1 - u * u)

      chaos[i * 3] = r * s * Math.cos(phi)
      chaos[i * 3 + 1] = r * u
      chaos[i * 3 + 2] = r * s * Math.sin(phi)

      const color = palette[
        Math.floor(Math.random() * palette.length)
      ]

      colors[i * 3] = color.r
      colors[i * 3 + 1] = color.g
      colors[i * 3 + 2] = color.b

      sizes[i] = Math.random() * 2 + 0.7
    }

    const g = new THREE.BufferGeometry()

    g.setAttribute(
      'position',
      new THREE.BufferAttribute(target, 3)
    )
    g.setAttribute(
      'aChaos',
      new THREE.BufferAttribute(chaos, 3)
    )
    g.setAttribute(
      'aColor',
      new THREE.BufferAttribute(colors, 3)
    )
    g.setAttribute(
      'aSize',
      new THREE.BufferAttribute(sizes, 1)
    )

    return g
  }, [])

  const uniforms = useMemo(() => ({
    uProgress: { value: 0 },
    uTime: { value: 0 },
  }), [])

  useFrame((_, delta) => {
    if (!material.current) return

    const uniforms = material.current.uniforms

    uniforms.uProgress.value = THREE.MathUtils.damp(
      uniforms.uProgress.value,
      state === 'CHAOS' ? 1 : 0,
      2.2,
      delta
    )

    uniforms.uTime.value += delta
  })

  return (
    <points geometry={geometry} frustumCulled={false}>
      <shaderMaterial
        ref={material}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        vertexShader={`
          uniform float uProgress;
          uniform float uTime;

          attribute vec3 aChaos;
          attribute vec3 aColor;
          attribute float aSize;

          varying vec3 vColor;

          void main() {
            vColor = aColor;

            vec3 pos = mix(
              position,
              aChaos,
              uProgress
            );

            pos.y += sin(
              uTime * 1.5 + pos.x * 2.0
            ) * 0.08 * uProgress;

            vec4 mvPosition =
              modelViewMatrix * vec4(pos, 1.0);

            gl_Position =
              projectionMatrix * mvPosition;

            gl_PointSize = clamp(
              aSize * 35.0 / -mvPosition.z,
              1.0,
              12.0
            );
          }
        `}
        fragmentShader={`
          varying vec3 vColor;

          void main() {
            float d = distance(
              gl_PointCoord,
              vec2(0.5)
            );

            if (d > 0.5) discard;

            float glow =
              1.0 - smoothstep(0.0, 0.5, d);

            gl_FragColor = vec4(
              vColor * 0.85,
              glow
            );
          }
        `}
      />
    </points>
  )
}

function TreeStar({ state }: { state: TreeState }) {
  const mesh = useRef<THREE.Mesh>(null!)

  const shape = useMemo(() => {
    const s = new THREE.Shape()

    for (let i = 0; i < 10; i++) {
      const a = Math.PI / 2 + i * Math.PI / 5
      const r = i % 2 === 0 ? 0.65 : 0.28
      const x = Math.cos(a) * r
      const y = Math.sin(a) * r

      if (i === 0) s.moveTo(x, y)
      else s.lineTo(x, y)
    }

    s.closePath()
    return s
  }, [])

  useFrame((_, delta) => {
    if (!mesh.current) return

    mesh.current.rotation.y += delta * 0.5

    const scale = THREE.MathUtils.damp(
      mesh.current.scale.x,
      state === 'FORMED' ? 1 : 0.15,
      3,
      delta
    )

    mesh.current.scale.setScalar(scale)
  })

  return (
    <mesh ref={mesh} position={[0, 4.4, 0]}>
      <extrudeGeometry
        args={[
          shape,
          {
            depth: 0.15,
            bevelEnabled: true,
            bevelSize: 0.04,
            bevelThickness: 0.04,
          },
        ]}
      />
      <meshStandardMaterial
        color="#E9C77B"
        emissive="#FFD477"
        emissiveIntensity={3}
        metalness={0.8}
        roughness={0.2}
      />
    </mesh>
  )
}

function ChristmasTree({
  state,
}: {
  state: TreeState
}) {
  const group = useRef<THREE.Group>(null!)

  useFrame((_, delta) => {
    if (group.current) {
      group.current.rotation.y += delta * 0.12
    }
  })

  return (
    <group ref={group}>
      <Foliage state={state} />
      <TreeStar state={state} />
      <Ornaments state={state} />
    </group>
  )
}

export default function App() {
  const [state, setState] =
    useState<TreeState>('FORMED')

  return (
    <main className="christmas-page">
      <MusicPlayer />
      <WishBubbles />
      <Snowflakes />
      <div className="scene">
        <Canvas
          camera={{
            position: [0, 4, 20],
            fov: 45,
          }}
          dpr={[1, 1.5]}
        >
          

          <Suspense fallback={null}>
  <Environment
    preset="lobby"
    background={false}
    environmentIntensity={1}
  />
</Suspense>

          <pointLight
            position={[5, 8, 5]}
            color="#83CFFF"
            intensity={35}
          />

          <pointLight
            position={[-5, 3, 3]}
            color="#E9C77B"
            intensity={25}
          />

          <Stars
            radius={60}
            depth={40}
            count={2500}
            factor={3}
            fade
            speed={0.5}
          />

          <ChristmasTree state={state} />

          <OrbitControls
            target={[0, 0, 0]}
            enablePan={false}
            enableDamping
            minDistance={10}
            maxDistance={35}
          />

          <EffectComposer>
            <Bloom
              luminanceThreshold={0.8}
              luminanceSmoothing={0.3}
              intensity={1.2}
              mipmapBlur
            />
          </EffectComposer>
        </Canvas>
      </div>

      <header className="page-header">
        <p className="eyebrow">
          a splendid CHRISTMAS ~made in China hahaha
        </p>
        <h1>Katie's Interactive Christmas Tree</h1>
        <p className="subtitle">
          🎇新年快乐！🎈.
        </p>
      </header>

      <div className="state-label">
        {state === 'FORMED'
          ? '✦ FORMED'
          : '✦ CHAOS'}
      </div>

      <footer className="controls">
        <div className="greeting">
  <p className="greeting-title">
    祝Katie 和 her friends！！
  </p>
  <p>继续有趣赤诚、安乐无忧~</p>
  <p>找到方向、上岸（喜欢的工作、心水的学校）、</p>
  <p>去想去的地方、做想成为的自己。</p>
</div>

        <div className="button-group">
          <button
            onClick={() => setState('FORMED')}
            className={state === 'FORMED' ? 'active' : ''}
          >
            ✦ FORM
          </button>

          <button
            onClick={() => setState('CHAOS')}
            className={state === 'CHAOS' ? 'active' : ''}
          >
            ✧ UNLEASH
          </button>
        </div>

        <p className="hint">
          世界不能没有AI，就像世界不能没有ai“爱”。
                                     --- Katie 
          /冬天来了，春天还会远吗？
        </p>
      </footer>
    </main>
  )
}
