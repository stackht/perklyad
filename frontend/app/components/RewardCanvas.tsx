"use client";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { heroExit } from "./sceneMotion";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import SectionModels, { modelNames } from "./SectionModels";
import * as THREE from "three";
function RewardOrbit({
  reducedMotion,
  embedded,
}: {
  reducedMotion: boolean;
  embedded: boolean;
}) {
  const group = useRef<THREE.Group>(null);
  const coin = useRef<THREE.Group>(null);
  const target = useRef(new THREE.Vector2());
  const smooth = useRef(new THREE.Vector2());
  const { size, viewport } = useThree();
  // Project the coin's 1.44 unit diameter to the same size as the CSS preview.
  const mobile = !embedded && size.width < 768;
  const baseScale =
    Math.min(
      viewport.width * (embedded ? 0.34 : mobile ? 0.3 : 0.15),
      viewport.height * (embedded ? 0.58 : mobile ? 0.2 : 0.3),
    ) / 1.44;
  const scrollScale = (progress: number) =>
    baseScale * (1 - heroExit(progress));
  useEffect(() => {
    const onMove = (e: PointerEvent) =>
      target.current.set(
        (e.clientX / innerWidth - 0.5) * 0.52,
        (e.clientY / innerHeight - 0.5) * 0.42,
      );
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);
  useFrame((state, delta) => {
    if (!group.current) return;
    if (state.scene.userData.preparing) {
      group.current.visible = state.scene.userData.preparing === "coin";
      group.current.scale.setScalar(baseScale);
      return;
    }
    const t = state.clock.elapsedTime;
    smooth.current.lerp(target.current, 0.06);

    group.current.rotation.x = THREE.MathUtils.lerp(
      group.current.rotation.x,
      smooth.current.y,
      0.06,
    );
    group.current.rotation.y = 0.32 * Math.sin(t * 0.47) + smooth.current.x;
    group.current.rotation.z = THREE.MathUtils.lerp(
      group.current.rotation.z,
      smooth.current.x,
      0.06,
    );
    group.current.position.y =
      (mobile ? -1.12 : 0) + Math.sin((t * Math.PI * 2) / 5) * 0.12;
    const scroll = embedded ? 0 : window.scrollY / Math.max(1, innerHeight);
    if (coin.current)
      coin.current.rotation.y =
        (t * Math.PI) / 6 + scroll * Math.PI * 0.45 + smooth.current.x;
    const exit = heroExit(scroll);
    group.current.visible = exit < 1;
    if (!group.current.visible) return;
    group.current.rotation.y += exit * 0.92;
    group.current.position.y += exit * viewport.height * (mobile ? 0.53 : 0.38);
    const side = embedded || mobile ? 0 : viewport.width * (0.24 + 0.09 * exit);
    group.current.position.x = THREE.MathUtils.damp(
      group.current.position.x,
      side + smooth.current.x * 0.56,
      3,
      delta,
    );
    group.current.scale.setScalar(scrollScale(scroll));
  });
  const mark = useMemo(() => {
    const p = new THREE.Shape();
    p.moveTo(-0.19, -0.34);
    p.lineTo(-0.19, 0.34);
    p.lineTo(0.075, 0.34);
    p.bezierCurveTo(0.4, 0.34, 0.4, -0.12, 0.075, -0.12);
    p.lineTo(-0.025, -0.12);
    p.lineTo(-0.025, -0.34);
    p.closePath();
    const hole = new THREE.Path();
    hole.moveTo(-0.025, 0.02);
    hole.lineTo(0.06, 0.02);
    hole.bezierCurveTo(0.19, 0.02, 0.19, 0.2, 0.06, 0.2);
    hole.lineTo(-0.025, 0.2);
    hole.closePath();
    p.holes.push(hole);
    return p;
  }, []);
  const gold = new THREE.MeshPhysicalMaterial({
    color: "#B8A8FF",
    metalness: 0.3,
    roughness: 0.15,
    iridescence: 1,
    iridescenceIOR: 1.65,
    iridescenceThicknessRange: [100, 600],
    clearcoat: 1,
    clearcoatRoughness: 0.12,
    emissive: "#24155c",
    emissiveIntensity: 0.28,
  });
  return (
    <group
      ref={group}
      scale={scrollScale(
        embedded ? 0 : window.scrollY / Math.max(1, innerHeight),
      )}
      position={[
        embedded || mobile ? 0 : viewport.width * 0.24,
        mobile ? -1.12 : 0,
        0,
      ]}
    >
      <group ref={coin}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.72, 0.72, 0.2, 96]} />
          <primitive object={gold} attach="material" />
        </mesh>
        {[0, Math.PI].map((angle) => (
          <group key={angle} rotation={[0, angle, 0]}>
            <mesh position={[0, 0, 0.115]}>
              <torusGeometry args={[0.55, 0.025, 12, 96]} />
              <meshPhysicalMaterial
                color="#FF7A66"
                metalness={0.3}
                roughness={0.2}
                emissive="#FF7A66"
                emissiveIntensity={0.4}
              />
            </mesh>
            <mesh position={[0, 0, 0.13]}>
              <torusGeometry args={[0.76, 0.014, 8, 128]} />
              <meshBasicMaterial color="#C3B9FF" transparent opacity={0.55} />
            </mesh>
            <mesh position={[-0.04, 0, 0.105]}>
              <extrudeGeometry
                args={[
                  mark,
                  {
                    depth: 0.04,
                    bevelSegments: 4,
                    bevelThickness: 0.012,
                    bevelSize: 0.012,
                  },
                ]}
              />
              <meshStandardMaterial
                color="#fff6ed"
                emissive="#ffac94"
                emissiveIntensity={0.35}
              />
            </mesh>
          </group>
        ))}
      </group>
      <OrbitToken
        radius={1.48}
        angle={0}
        color="#FF7A66"
        reducedMotion={reducedMotion}
      />
      <OrbitToken
        radius={1.48}
        angle={2.094}
        color="#7C5CFF"
        reducedMotion={reducedMotion}
      />
      <OrbitToken
        radius={1.48}
        angle={4.188}
        color="#B7D4FF"
        reducedMotion={reducedMotion}
      />
      <mesh rotation={[Math.PI / 2.3, 0.1, 0.2]}>
        <torusGeometry args={[1.92, 0.008, 8, 160]} />
        <meshBasicMaterial color="#A5A1C2" transparent opacity={0.4} />
      </mesh>
    </group>
  );
}
function OrbitToken({
  radius,
  angle,
  color,
  reducedMotion,
}: {
  radius: number;
  angle: number;
  color: string;
  reducedMotion: boolean;
}) {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (ref.current && !reducedMotion) {
      const a = angle + clock.elapsedTime * 0.09;
      ref.current.position.set(
        Math.cos(a) * radius,
        Math.sin(a) * radius * 0.52,
        Math.sin(a * 1.4) * 0.16,
      );
      ref.current.rotation.y = clock.elapsedTime * 0.12;
    }
  });
  return (
    <group
      ref={ref}
      position={[Math.cos(angle) * radius, Math.sin(angle) * radius * 0.52, 0]}
    >
      <mesh>
        <sphereGeometry args={[0.18, 32, 32]} />
        <meshPhysicalMaterial
          color={color}
          metalness={0.3}
          roughness={0.15}
          iridescence={1}
          iridescenceIOR={1.65}
          iridescenceThicknessRange={[100, 600]}
          clearcoat={1}
        />
      </mesh>
      <mesh scale={1.25}>
        <sphereGeometry args={[0.18, 20, 20]} />
        <meshBasicMaterial
          color={color}
          transparent
          opacity={0.07}
          side={THREE.BackSide}
        />
      </mesh>
    </group>
  );
}
function Dust({
  count,
  reducedMotion,
}: {
  count: number;
  reducedMotion: boolean;
}) {
  const ref = useRef<THREE.Points>(null);
  const positions = useMemo(() => {
    const a = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      a[i * 3] = (Math.random() - 0.5) * 9;
      a[i * 3 + 1] = (Math.random() - 0.5) * 6;
      a[i * 3 + 2] = (Math.random() - 0.5) * 4 - 1;
    }
    return a;
  }, [count]);
  useFrame((_, d) => {
    if (ref.current && !reducedMotion) {
      ref.current.rotation.y += d * 0.012;
      ref.current.rotation.x += d * 0.004;
    }
  });
  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        color="#D7D0FF"
        size={0.018}
        transparent
        opacity={0.58}
        sizeAttenuation
      />
    </points>
  );
}
function Scene({
  reducedMotion,
  embedded,
}: {
  reducedMotion: boolean;
  embedded: boolean;
}) {
  const { size } = useThree();
  return (
    <>
      <ambientLight intensity={0.42} />
      <pointLight
        position={[-4, 3, 4]}
        color="#7C5CFF"
        intensity={42}
        distance={12}
      />
      <pointLight
        position={[4, -2, 3]}
        color="#FF7A66"
        intensity={30}
        distance={11}
      />
      <Suspense fallback={null}>
        <Environment resolution={128}>
          <Lightformer
            form="rect"
            intensity={3.5}
            color="#ffe7df"
            scale={[6, 1.2, 1]}
            position={[0, 2, 4]}
            rotation={[0, Math.PI, -0.38]}
          />
          <Lightformer
            form="rect"
            intensity={3}
            color="#9E8CFF"
            scale={[5, 3, 1]}
            position={[-4, 2, -3]}
            rotation={[0, Math.PI / 3, 0]}
          />
          <Lightformer
            form="rect"
            intensity={2.5}
            color="#FF806F"
            scale={[4, 2, 1]}
            position={[4, -1, -2]}
            rotation={[0, -Math.PI / 3, 0]}
          />
          <Lightformer
            form="ring"
            intensity={2}
            color="#B7D4FF"
            scale={3}
            position={[0, 4, 1]}
          />
        </Environment>
      </Suspense>
      {!embedded && <SectionModels />}
      <Dust
        count={embedded ? 48 : size.width < 768 ? 100 : 300}
        reducedMotion={reducedMotion}
      />
      <RewardOrbit reducedMotion={reducedMotion} embedded={embedded} />
    </>
  );
}

type Report = (completed: number, total: number) => void;
function FirstPaint({
  failed,
  done,
  embedded,
  report,
}: {
  failed: () => void;
  done: () => void;
  embedded: boolean;
  report?: Report;
}) {
  const stages = useMemo(
    () => ["coin", ...(embedded ? [] : modelNames), "position"],
    [embedded],
  );
  const index = useRef(-1);
  const pending = useRef<{
    gpu: WebGL2RenderingContext;
    sync: WebGLSync;
  } | null>(null);
  useEffect(
    () => () => {
      const q = pending.current;
      if (q) q.gpu.deleteSync(q.sync);
      pending.current = null;
    },
    [],
  );
  // This runs before the models. Each fence tracks the previous frame's GPU
  // commands without blocking the main thread while shaders compile.
  useFrame(({ gl, scene }) => {
    if (index.current >= stages.length) return;
    const gpu = gl.getContext() as WebGL2RenderingContext;
    if (gpu.isContextLost()) return;
    if (index.current === -1) {
      scene.userData.preparing = "lighting";
      if (!scene.environment) return;
      // Compile the real materials and submit geometry at a small pixel cost.
      const size = gl.getSize(new THREE.Vector2());
      gl.setScissor(
        Math.max(0, size.x / 2 - 32),
        Math.max(0, size.y / 2 - 32),
        64,
        64,
      );
      gl.setScissorTest(true);
    } else {
      const sync =
        pending.current?.sync ??
        gpu.fenceSync(gpu.SYNC_GPU_COMMANDS_COMPLETE, 0);
      if (sync) {
        if (!pending.current) {
          pending.current = { gpu, sync };
          gpu.flush();
        }
        const result = gpu.clientWaitSync(sync, 0, 0);
        if (result === gpu.TIMEOUT_EXPIRED) return;
        if (result === gpu.WAIT_FAILED) {
          gl.setScissorTest(false);
          failed();
          return;
        }
        gpu.deleteSync(sync);
        pending.current = null;
      }
    }
    const next = ++index.current;
    report?.(3 + next, 3 + stages.length);
    const stage = stages[next];
    if (stage === "position") gl.setScissorTest(false);
    scene.userData.preparing = stage === "position" ? undefined : stage;
    if (next === stages.length) done();
  }, -2);
  return null;
}
export default function RewardCanvas({
  visible,
  embedded = false,
  report,
  setMode,
}: {
  visible: boolean;
  embedded?: boolean;
  report?: Report;
  setMode: (mode: "live" | "fallback") => void;
}) {
  const [supported, setSupported] = useState(false);
  useEffect(() => {
    const probe = document.createElement("canvas").getContext("webgl2");
    if (!probe) return setMode("fallback");
    probe.getExtension("WEBGL_lose_context")?.loseContext();
    report?.(1, modelNames.length + 5);
    setSupported(true);
  }, []);
  if (!supported) return null;
  return (
    <Canvas
      dpr={[
        1,
        matchMedia("(pointer: coarse), (max-width: 767px)").matches
          ? 1.25
          : 1.75,
      ]}
      camera={{ position: [0, 0, 6.3], fov: 38 }}
      gl={{
        alpha: true,
        antialias: true,
        powerPreference: "high-performance",
      }}
      frameloop={visible ? "always" : "never"}
      onCreated={({ gl }) => {
        report?.(2, modelNames.length + 5);
        gl.setClearColor("#07060F", 0);
        const element = gl.domElement;
        const lost = () => setMode("fallback");
        element.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
          lost();
        });
      }}
    >
      <Scene reducedMotion={false} embedded={embedded} />
      <FirstPaint
        failed={() => setMode("fallback")}
        embedded={embedded}
        report={report}
        done={() => setMode("live")}
      />
    </Canvas>
  );
}
