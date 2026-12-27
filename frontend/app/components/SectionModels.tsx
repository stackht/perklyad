import { chapterPose } from "./sceneMotion";
import { useMemo, useRef, useEffect, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import * as T from "three";

const violet = "#8961ff",
  pearl = "#f3deff",
  coral = "#ff684b";
function Finish({ color = violet }: { color?: string }) {
  return (
    <meshPhysicalMaterial
      color={color}
      metalness={0.34}
      roughness={0.22}
      clearcoat={1}
      iridescence={0.45}
      emissive={color}
      emissiveIntensity={0.18}
    />
  );
}
function Rim({
  radius,
  width = 0.025,
  color = pearl,
}: {
  radius: number;
  width?: number;
  color?: string;
}) {
  return (
    <mesh>
      <torusGeometry args={[radius, width, 10, 80]} />
      <Finish color={color} />
    </mesh>
  );
}
function Plate({
  shape,
  color,
  depth = 0.09,
}: {
  shape: T.Shape;
  color: string;
  depth?: number;
}) {
  return (
    <mesh>
      <extrudeGeometry
        args={[
          shape,
          { depth, bevelThickness: 0.025, bevelSize: 0.025, bevelSegments: 3 },
        ]}
      />
      <Finish color={color} />
    </mesh>
  );
}
function Compass() {
  const needle = useRef<T.Group>(null);
  const tip = useMemo(() => {
    const s = new T.Shape();
    s.moveTo(-0.125, 0);
    s.lineTo(0, 0.63);
    s.lineTo(0.125, 0);
    s.closePath();
    return s;
  }, []);
  return (
    <>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.84, 0.8, 0.19, 72]} />
        <Finish color="#32196f" />
      </mesh>
      <group position-z={0.11}>
        <Rim radius={0.805} width={0.065} color={violet} />
        <Rim radius={0.726} width={0.014} />
        {Array.from({ length: 32 }, (_, i) => (
          <group key={i} rotation-z={(i * Math.PI) / 16}>
            <mesh position-y={0.645}>
              <boxGeometry
                args={[i % 4 ? 0.015 : 0.035, i % 4 ? 0.06 : 0.13, 0.03]}
              />
              <Finish color={i % 8 ? pearl : coral} />
            </mesh>
          </group>
        ))}
        <group ref={needle} name="needle" position-z={0.04}>
          <Plate shape={tip} color={coral} />
          <group rotation-z={Math.PI}>
            <Plate shape={tip} color={pearl} />
          </group>
          <mesh position-z={0.12}>
            <sphereGeometry args={[0.105, 24, 16]} />
            <Finish />
          </mesh>
        </group>
      </group>
      <group position-y={0.93}>
        <Rim radius={0.12} width={0.04} />
      </group>
    </>
  );
}
function Shield() {
  const shape = useMemo(() => {
    const s = new T.Shape();
    s.moveTo(0, 0.85);
    s.quadraticCurveTo(0.34, 0.66, 0.71, 0.62);
    s.lineTo(0.69, 0.03);
    s.quadraticCurveTo(0.66, -0.52, 0, -0.84);
    s.quadraticCurveTo(-0.66, -0.52, -0.69, 0.03);
    s.lineTo(-0.71, 0.62);
    s.quadraticCurveTo(-0.34, 0.66, 0, 0.85);
    return s;
  }, []);
  return (
    <>
      <Plate shape={shape} color={pearl} />
      <group scale={0.91} position-z={0.1}>
        <Plate shape={shape} color={violet} />
      </group>
      <group name="check" position-z={0.26}>
        <RoundedBox
          args={[0.43, 0.14, 0.12]}
          radius={0.055}
          position={[-0.2, -0.04, 0]}
          rotation-z={-0.8}
        >
          <Finish color={coral} />
        </RoundedBox>
        <RoundedBox
          args={[0.77, 0.14, 0.12]}
          radius={0.055}
          position={[0.17, 0.085, 0]}
          rotation-z={0.82}
        >
          <Finish color={coral} />
        </RoundedBox>
      </group>
      <group name="guard">
        <Rim radius={1} width={0.017} />
        <mesh position-x={1}>
          <sphereGeometry args={[0.08, 16, 12]} />
          <Finish color={coral} />
        </mesh>
      </group>
    </>
  );
}
function Passes() {
  const shape = useMemo(() => {
    const s = new T.Shape();
    s.moveTo(-0.86, 0.48);
    s.lineTo(0.86, 0.48);
    s.lineTo(0.86, 0.14);
    s.bezierCurveTo(0.65, 0.14, 0.65, -0.14, 0.86, -0.14);
    s.lineTo(0.86, -0.48);
    s.lineTo(-0.86, -0.48);
    s.lineTo(-0.86, -0.14);
    s.bezierCurveTo(-0.65, -0.14, -0.65, 0.14, -0.86, 0.14);
    s.closePath();
    return s;
  }, []);
  return (
    <>
      {[coral, "#b6afff", violet].map((color, i) => (
        <group key={color} name={"pass" + i} position-z={(i - 1) * 0.17}>
          <Plate shape={shape} color={color} depth={0.05} />
          {i === 2 && (
            <group position-z={0.105}>
              {[-1, 1].map((n) => (
                <group key={n} position={[-0.18 + 0.18 * n, -0.16 * n, 0]}>
                  <Rim radius={0.085} width={0.03} />
                </group>
              ))}
              <RoundedBox
                args={[0.075, 0.64, 0.06]}
                position-x={-0.18}
                radius={0.028}
                rotation-z={-0.57}
              >
                <Finish color={pearl} />
              </RoundedBox>
              {[-0.34, -0.17, 0, 0.17, 0.34].map((y) => (
                <mesh key={y} position={[0.42, y, 0]}>
                  <boxGeometry args={[0.03, 0.09, 0.02]} />
                  <Finish color={pearl} />
                </mesh>
              ))}
            </group>
          )}
        </group>
      ))}
    </>
  );
}
function Horn() {
  return (
    <>
      <group name="speaker">
        <mesh rotation-z={-Math.PI / 2}>
          <cylinderGeometry args={[0.56, 0.19, 1.02, 56, 1, true]} />
          <meshPhysicalMaterial
            side={T.DoubleSide}
            color={violet}
            emissive="#271372"
            clearcoat={1}
          />
        </mesh>
        <group rotation-y={Math.PI / 2} position-x={0.51}>
          <Rim radius={0.56} width={0.052} color={coral} />
        </group>
        <mesh position-x={-0.49} rotation-z={Math.PI / 2}>
          <cylinderGeometry args={[0.21, 0.21, 0.35, 40]} />
          <Finish color={pearl} />
        </mesh>
        <RoundedBox
          args={[0.19, 0.58, 0.21]}
          radius={0.06}
          position={[-0.31, -0.4, 0]}
          rotation-z={0.26}
        >
          <Finish color={coral} />
        </RoundedBox>
      </group>
      {[0, 1, 2].map((i) => (
        <group key={i} name={"wave" + i} rotation-y={Math.PI / 2}>
          <Rim radius={0.55} width={0.018} color={i === 1 ? coral : pearl} />
        </group>
      ))}
    </>
  );
}

const parts = { compass: Compass, shield: Shield, ticket: Passes, horn: Horn };
type Form = keyof typeof parts;
function Piece({ name }: { name: Form }) {
  const root = useRef<T.Group>(null);
  const Model = parts[name];
  useEffect(() => {
    const node = document.querySelector<HTMLElement>(
      '.landing-dark [data-form="' + name + '"]',
    );
    const group = root.current;
    if (!node || !group) return;
    group.userData.anchor = node;
    const observer = new IntersectionObserver(
      ([entry]) => {
        group.userData.nearby = entry.isIntersecting;
      },
      { rootMargin: "96px" },
    );
    observer.observe(node);
    group.userData.button = node
      .closest("section")
      ?.querySelector("[aria-pressed]");
    group.traverse((o) => {
      if (o.name) group.userData[o.name] = o;
    });
    return () => observer.disconnect();
  }, [name]);
  useFrame(({ clock, size, viewport }, dt) => {
    const g = root.current;
    if (!g?.userData.anchor) return;
    const m = g.userData;
    if (m.nearby === false) {
      g.visible = false;
      return;
    }
    const r = m.anchor.getBoundingClientRect();
    g.visible = r.bottom > 0 && r.top < size.height;
    if (!g.visible) return;
    const mid = r.top + r.height / 2;
    const x = r.left + r.width / 2;
    const px = viewport.width / size.width;
    const p = 1 - mid / size.height;
    const t = clock.elapsedTime;
    const { presence, turn: phase } = chapterPose(p);
    if (presence <= 0) {
      g.visible = false;
      return;
    }
    const direction = x > size.width / 2 ? 1 : -1;
    const tilt = (m.tilt = T.MathUtils.damp(
      m.tilt ?? 0,
      Number(m.anchor.dataset.x || 0),
      6,
      dt,
    ));
    const pitch = (m.pitch = T.MathUtils.damp(
      m.pitch ?? 0,
      Number(m.anchor.dataset.y || 0),
      6,
      dt,
    ));
    g.position.set(
      (x - size.width / 2 + direction * phase * r.width * 0.22) * px,
      (size.height / 2 - mid + phase * r.width * 0.14) * px,
      0,
    );
    g.scale.setScalar(px * r.width * 0.44 * presence);
    const turn = ((size.width / 2 - x) / size.width) * 0.38 + tilt * 0.35;
    g.rotation.set(0.2 + pitch * 0.26, turn, 0);
    if (name === "compass") {
      g.rotation.x = -0.4 + 0.18 * Math.sin(t * 1.4) + pitch * 0.28;
      g.rotation.y += 0.38 * Math.cos(t * 0.88) - phase * 1.24;
      m.needle.rotation.z =
        1.3 * Math.sin(t * 1.42) +
        0.18 * Math.sin(t * 4.26) +
        p * 5 +
        tilt * 1.4;
    } else if (name === "shield") {
      const active = m.button?.getAttribute("aria-pressed") === "true";
      g.rotation.y += 0.38 * Math.sin(t * 1.15) + phase * 1.55;
      m.guard.rotation.set(1.1, t * 0.85, t * 1.65);
      m.check.position.z = T.MathUtils.damp(
        m.check.position.z,
        active ? 0.48 : 0.27,
        7,
        dt,
      );
      m.check.scale.setScalar(
        T.MathUtils.damp(m.check.scale.x, active ? 1.25 : 0.83, 6, dt),
      );
      m.check.rotation.z = T.MathUtils.damp(
        m.check.rotation.z,
        active ? Math.PI * 2 : 0,
        7,
        dt,
      );
    } else if (name === "ticket") {
      g.rotation.set(
        -0.28 + 0.21 * Math.cos(t) + pitch * 0.18,
        turn + 0.32 * Math.sin(t),
        -0.19 + phase * 0.82,
      );
      const spread = presence * (0.5 + 0.5 * Math.sin(t * 1.8 + p * 3));
      for (let i = 0; i < 3; i++) {
        const card = m["pass" + i];
        card.position.y = (1 - i) * (0.06 + spread * 0.21);
        card.rotation.z = (1 - i) * (0.06 + spread * 0.32);
        card.position.x = (1 - i) * (0.04 + spread * 0.14);
      }
    } else {
      const beat = (t * 0.62 + p * 0.5 + 1) % 1;
      g.rotation.set(
        -0.16 + pitch * 0.18,
        turn - 0.63 + phase * 1.25,
        0.24 + 0.1 * Math.sin(t * 3) + (p - 0.5) * 0.52,
      );
      m.speaker.position.x =
        -0.2 - 0.13 * Math.sin(Math.PI * beat) * Math.exp(-beat * 4);
      for (let i = 0; i < 3; i++) {
        const wave = m["wave" + i];
        const f = (beat + i / 3) % 1;
        wave.position.x = 0.37 + f * 0.85;
        wave.scale.set(1 + f * 0.58, 1 + f * 0.58, Math.sin(f * Math.PI));
        wave.children[0].material.transparent = true;
        wave.children[0].material.opacity = Math.sin(f * Math.PI);
      }
    }
  });
  return (
    <group ref={root} visible={false}>
      <Model />
    </group>
  );
}
function NearbyModel({ name }: { name: Form }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    const node = document.querySelector(
      '.landing-dark [data-form="' + name + '"]',
    );
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setMounted(true);
          observer.disconnect();
        }
      },
      { rootMargin: "60% 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [name]);
  return mounted ? <Piece name={name} /> : null;
}
export default function SectionModels() {
  return (
    <>
      {(Object.keys(parts) as Form[]).map((name) => (
        <NearbyModel key={name} name={name} />
      ))}
    </>
  );
}
