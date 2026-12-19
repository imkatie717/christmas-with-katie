
import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

type TreeState = 'FORMED' | 'CHAOS'

type OrnamentData = {
  target: THREE.Vector3
  chaos: THREE.Vector3
  current: THREE.Vector3
  rotation: THREE.Euler
  scale: number
  color: THREE.Color
}

const palette = [
  '#123D99',
  '#397BE5',
  '#83CFFF',
  '#E9C77B',
  '#DCE7F5',
]

const dummy = new THREE.Object3D()

// 球形混沌坐标
function chaosPosition(radius = 6) {
  const u = Math.random() * 2 - 1
  const angle = Math.random() * Math.PI * 2
  const r = Math.cbrt(Math.random()) * radius
  const s = Math.sqrt(1 - u * u)

  return new THREE.Vector3(
    r * s * Math.cos(angle),
    r * u,
    r * s * Math.sin(angle)
  )
}

// 圣诞树表面坐标
function treePosition() {
  const h = Math.random() * 0.9
  const angle = Math.random() * Math.PI * 2
  const radius = (1 - h) * 3.4 + 0.1

  return new THREE.Vector3(
    Math.cos(angle) * radius,
    h * 8 - 4,
    Math.sin(angle) * radius
  )
}

// 金属彩球
function Baubles({ state }: { state: TreeState }) {
  const mesh = useRef<THREE.InstancedMesh>(null!)

  const count = 180

  const data = useMemo<OrnamentData[]>(() => {
    return Array.from({ length: count }, (_, i) => {
      const target = treePosition()

      const color =
        i < 80
          ? palette[i % 3]
          : i < 140
            ? '#E9C77B'
            : '#DCE7F5'

      return {
        target,
        chaos: chaosPosition(),
        current: target.clone(),
        rotation: new THREE.Euler(),
        scale: 0.09 + Math.random() * 0.14,
        color: new THREE.Color(color),
      }
    })
  }, [])

  useFrame((_, delta) => {
    if (!mesh.current) return

    data.forEach((item, i) => {
      const destination =
        state === 'CHAOS' ? item.chaos : item.target

      item.current.lerp(
        destination,
        1 - Math.exp(-3.2 * delta)
      )

      dummy.position.copy(item.current)
      dummy.rotation.set(0, 0, 0)
      dummy.scale.setScalar(item.scale)
      dummy.updateMatrix()

      mesh.current.setMatrixAt(i, dummy.matrix)
      mesh.current.setColorAt(i, item.color)
    })

    mesh.current.instanceMatrix.needsUpdate = true

    if (mesh.current.instanceColor) {
      mesh.current.instanceColor.needsUpdate = true
    }
  })

  return (
    <instancedMesh
      ref={mesh}
      args={[undefined, undefined, count]}
      frustumCulled={false}
    >
      <sphereGeometry args={[1, 20, 20]} />

      <meshStandardMaterial
        color="#FFFFFF"
        metalness={0.85}
        roughness={0.18}
        envMapIntensity={1.4}
      />
    </instancedMesh>
  )
}

// 礼物盒及丝带
function Gifts({ state }: { state: TreeState }) {
  const boxes = useRef<THREE.InstancedMesh>(null!)
  const ribbonX = useRef<THREE.InstancedMesh>(null!)
  const ribbonZ = useRef<THREE.InstancedMesh>(null!)

  const count = 36

  const data = useMemo<OrnamentData[]>(() => {
    return Array.from({ length: count }, (_, i) => {
      const angle = i * 2.39996
      const radius = 1.5 + Math.random() * 2.1

      const target = new THREE.Vector3(
        Math.cos(angle) * radius,
        -4.1 + Math.random() * 0.15,
        Math.sin(angle) * radius
      )

      return {
        target,
        chaos: chaosPosition(6.5),
        current: target.clone(),
        rotation: new THREE.Euler(
          0,
          Math.random() * Math.PI,
          0
        ),
        scale: 0.3 + Math.random() * 0.35,
        color: new THREE.Color(
          palette[i % palette.length]
        ),
      }
    })
  }, [])

  useFrame((_, delta) => {
    if (
      !boxes.current ||
      !ribbonX.current ||
      !ribbonZ.current
    ) return

    data.forEach((item, i) => {
      const destination =
        state === 'CHAOS' ? item.chaos : item.target

      // 礼物盒较重，因此移动速度较慢
      item.current.lerp(
        destination,
        1 - Math.exp(-1.6 * delta)
      )

      dummy.position.copy(item.current)
      dummy.rotation.copy(item.rotation)

      // 礼物盒主体
      dummy.scale.setScalar(item.scale)
      dummy.updateMatrix()

      boxes.current.setMatrixAt(i, dummy.matrix)
      boxes.current.setColorAt(i, item.color)

      // 第一条金色丝带
      dummy.scale.set(
        item.scale * 1.025,
        item.scale * 1.025,
        item.scale * 0.16
      )
      dummy.updateMatrix()

      ribbonX.current.setMatrixAt(i, dummy.matrix)

      // 第二条金色丝带
      dummy.scale.set(
        item.scale * 0.16,
        item.scale * 1.03,
        item.scale * 1.025
      )
      dummy.updateMatrix()

      ribbonZ.current.setMatrixAt(i, dummy.matrix)
    })

    boxes.current.instanceMatrix.needsUpdate = true
    ribbonX.current.instanceMatrix.needsUpdate = true
    ribbonZ.current.instanceMatrix.needsUpdate = true

    if (boxes.current.instanceColor) {
      boxes.current.instanceColor.needsUpdate = true
    }
  })

  return (
    <group>
      <instancedMesh
        ref={boxes}
        args={[undefined, undefined, count]}
        frustumCulled={false}
      >
        <boxGeometry args={[1, 1, 1]} />

        <meshStandardMaterial
          color="#FFFFFF"
          metalness={0.35}
          roughness={0.3}
        />
      </instancedMesh>

      <instancedMesh
        ref={ribbonX}
        args={[undefined, undefined, count]}
        frustumCulled={false}
      >
        <boxGeometry args={[1, 1, 1]} />

        <meshStandardMaterial
          color="#E9C77B"
          metalness={0.8}
          roughness={0.25}
        />
      </instancedMesh>

      <instancedMesh
        ref={ribbonZ}
        args={[undefined, undefined, count]}
        frustumCulled={false}
      >
        <boxGeometry args={[1, 1, 1]} />

        <meshStandardMaterial
          color="#E9C77B"
          metalness={0.8}
          roughness={0.25}
        />
      </instancedMesh>
    </group>
  )
}

// 金色螺旋灯光
function FairyLights({
  state,
}: {
  state: TreeState
}) {
  const mesh = useRef<THREE.InstancedMesh>(null!)

  const count = 450

  const data = useMemo<OrnamentData[]>(() => {
    return Array.from({ length: count }, (_, i) => {
      const h = i / count
      const angle = h * Math.PI * 6
      const radius = (1 - h) * 3.4 + 0.12

      const target = new THREE.Vector3(
        Math.cos(angle) * radius,
        h * 8 - 4,
        Math.sin(angle) * radius
      )

      return {
        target,
        chaos: chaosPosition(7),
        current: target.clone(),
        rotation: new THREE.Euler(),
        scale: 0.035 + Math.random() * 0.025,
        color: new THREE.Color('#FFD88A'),
      }
    })
  }, [])

  useFrame(({ clock }, delta) => {
    if (!mesh.current) return

    const time = clock.getElapsedTime()

    data.forEach((item, i) => {
      const destination =
        state === 'CHAOS' ? item.chaos : item.target

      // 灯光极轻，移动速度最快
      item.current.lerp(
        destination,
        1 - Math.exp(-5 * delta)
      )

      const pulse =
        0.85 + Math.sin(time * 2 + i * 0.18) * 0.15

      dummy.position.copy(item.current)
      dummy.rotation.set(0, 0, 0)
      dummy.scale.setScalar(item.scale * pulse)
      dummy.updateMatrix()

      mesh.current.setMatrixAt(i, dummy.matrix)
    })

    mesh.current.instanceMatrix.needsUpdate = true
  })

  return (
    <instancedMesh
      ref={mesh}
      args={[undefined, undefined, count]}
      frustumCulled={false}
    >
      <sphereGeometry args={[1, 8, 8]} />

      <meshStandardMaterial
        color="#FFD88A"
        emissive="#FFC85A"
        emissiveIntensity={2.5}
        toneMapped={false}
      />
    </instancedMesh>
  )
}

export default function Ornaments({
  state,
}: {
  state: TreeState
}) {
  return (
    <group>
      <Baubles state={state} />
      <Gifts state={state} />
      <FairyLights state={state} />
    </group>
  )
}
