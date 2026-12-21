import { Suspense, useEffect, useMemo } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer, OrbitControls, useTexture } from "@react-three/drei";
import { Color, SRGBColorSpace, Vector2 } from "three";
import labelAsset from "@/assets/bpc-label-real-logo-tall.png.asset.json";
import surfaceAsset from "@/assets/vial-surface.webp.asset.json";

// The geometry follows the supplied BPC photo: short rounded shoulder,
// exposed neck, crimped aluminum collar and a low black flip-off cap.
function Vial({ onReady }: { onReady: () => void }) {
  const { invalidate, gl } = useThree();
  const [label, surface] = useTexture([labelAsset.url, surfaceAsset.url]);
  const colors = useMemo(() => {
    const css = getComputedStyle(document.documentElement);
    const token = (name: string) => new Color(`hsl(${css.getPropertyValue(name).trim().split(/\s+/).join(", ")})`);
    return { cap: token("--vial-cap"), glass: token("--vial-glass"), silver: token("--vial-aluminum"), powder: token("--vial-powder") };
  }, []);
  useEffect(() => {
    label.colorSpace = SRGBColorSpace;
    label.anisotropy = Math.min(16, gl.capabilities.getMaxAnisotropy());
    label.needsUpdate = true;
    invalidate();
    const frame = requestAnimationFrame(onReady);
    return () => cancelAnimationFrame(frame);
  }, [label, invalidate, onReady, gl]);
  const body = useMemo(() => [
    [0, -1.5], [.40, -1.5], [.54, -1.49], [.61, -1.46], [.65, -1.40],
    [.666, -1.32], [.666, .44], [.664, .55], [.65, .65], [.62, .73],
    [.57, .79], [.49, .84], [.44, .87], [.43, .92], [.43, 1.16],
    [.46, 1.19], [.46, 1.25], [.39, 1.25], [.385, .94], [.39, .88],
    [.45, .81], [.55, .73], [.60, .63], [.612, .50], [.612, -1.31],
    [.58, -1.39], [.48, -1.42], [0, -1.42],
  ].map(([r, y]) => new Vector2(r, y)), []);
  const collar = useMemo(() => [
    [0, 1.13], [.48, 1.13], [.55, 1.15], [.575, 1.19], [.578, 1.39],
    [.57, 1.43], [.53, 1.45], [0, 1.45],
  ].map(([r, y]) => new Vector2(r, y)), []);
  const cap = useMemo(() => [
    [0, 1.43], [.56, 1.43], [.595, 1.45], [.608, 1.48], [.608, 1.61],
    [.598, 1.64], [.57, 1.66], [.42, 1.667], [0, 1.667],
  ].map(([r, y]) => new Vector2(r, y)), []);
  return (
    <group rotation={[0, -Math.PI / 2, 0]}>
      <mesh>
        <latheGeometry args={[body, 128]} />
        <meshPhysicalMaterial color={colors.glass} transparent opacity={.18} roughness={.1} metalness={0} transmission={.15} thickness={.12} ior={1.46} clearcoat={1} envMapIntensity={1.2} depthWrite={false} />
      </mesh>
      <mesh position={[0, -.52, 0]}>
        <cylinderGeometry args={[.671, .671, 1.56, 128, 1, true]} />
        {/* The label already contains photographed shading: preserve its shop-photo
            blacks, white lettering and blue QR border without relighting it. */}
        <meshBasicMaterial map={label} toneMapped={false} />
      </mesh>
      <mesh position={[0, -1.33, 0]}>
        <cylinderGeometry args={[.60, .57, .15, 96]} />
        <meshStandardMaterial color={colors.powder} toneMapped={false} roughness={.96} bumpMap={surface} bumpScale={.013} />
      </mesh>
      <mesh position={[0, 1.10, 0]}>
        <cylinderGeometry args={[.38, .38, .20, 64]} />
        <meshStandardMaterial color={colors.cap} roughness={.85} />
      </mesh>
      <mesh>
        <latheGeometry args={[collar, 128]} />
        <meshStandardMaterial color={colors.silver} metalness={.75} roughness={.5} bumpMap={surface} bumpScale={.004} />
      </mesh>
      <mesh>
        <latheGeometry args={[cap, 128]} />
        <meshStandardMaterial color={colors.cap} roughness={.8} bumpMap={surface} bumpScale={.003} />
      </mesh>
      <mesh position={[0, 1.15, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <torusGeometry args={[.52, .018, 12, 96]} />
        <meshStandardMaterial color={colors.silver} metalness={.9} roughness={.4} />
      </mesh>
    </group>
  );
}

export default function Vial360Scene({ resetKey, onReady }: { resetKey: number; onReady: () => void }) {
  return (
    <Canvas key={resetKey} frameloop="demand" dpr={[1, 2]} camera={{ position: [0, .22, 6.7], fov: 36 }} gl={{ antialias: true, alpha: true }} onCreated={({ gl }) => {
      gl.domElement.setAttribute("aria-hidden", "true");
    }}>
      <ambientLight intensity={.6} />
      <directionalLight position={[3, 5, 4]} intensity={1.6} />
      <Environment resolution={128}>
        <Lightformer intensity={3} position={[-3, 2, 3]} scale={[1.5, 6, 1]} />
        <Lightformer intensity={2} position={[4, 1, 2]} scale={[1, 5, 1]} />
        <Lightformer intensity={2} position={[0, 4, -3]} scale={[5, 3, 1]} />
      </Environment>
      <Suspense fallback={null}>
        <Vial onReady={onReady} />
      </Suspense>
      <ContactShadows position={[0, -1.53, 0]} opacity={.3} scale={7} blur={2.8} far={4} resolution={128} frames={1} />
      <OrbitControls makeDefault enablePan={false} enableZoom={false} minPolarAngle={Math.PI / 3} maxPolarAngle={Math.PI * 2 / 3} rotateSpeed={.8} />
    </Canvas>
  );
}