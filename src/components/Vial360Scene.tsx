import { useEffect, useMemo } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { Environment, Lightformer, OrbitControls } from "@react-three/drei";
import { CanvasTexture, Color, SRGBColorSpace, Vector2 } from "three";

function Vial() {
  const { invalidate } = useThree();
  const materials = useMemo(() => {
    const css = getComputedStyle(document.documentElement);
    const token = (name: string) => new Color(`hsl(${css.getPropertyValue(name).trim().split(/\s+/).join(", ")})`);
    const dark = token("--navy");
    const light = token("--navy-foreground");
    const accent = token("--primary");
    const label = document.createElement("canvas");
    label.width = 2048;
    label.height = 1024;
    const ctx = label.getContext("2d");
    if (ctx) {
      ctx.fillStyle = dark.getStyle();
      ctx.fillRect(0, 0, label.width, label.height);
      ctx.textAlign = "center";
      // Front and reverse are an illustrative brand label, not a photographed back label.
      for (const x of [512, 1536]) {
        ctx.strokeStyle = accent.getStyle();
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(x, 160, 65, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = light.getStyle();
        ctx.font = "bold 66px Arial";
        ctx.fillText("CELL SYNC", x, 320);
        ctx.font = "30px Arial";
        ctx.fillText("S O L U T I O N S", x, 376);
        ctx.fillStyle = accent.getStyle();
        ctx.fillRect(x - 240, 424, 480, 5);
        ctx.fillStyle = light.getStyle();
        ctx.font = "bold 90px Arial";
        ctx.fillText("BPC-157", x, 570);
        ctx.font = "bold 60px Arial";
        ctx.fillText("5mg", x, 656);
        ctx.font = "bold 30px Arial";
        ctx.fillText("FOR RESEARCH USE ONLY", x, 790);
        ctx.font = "24px Arial";
        ctx.fillText("NOT FOR HUMAN / PET CONSUMPTION", x, 840);
      }
    }
    const texture = new CanvasTexture(label);
    texture.colorSpace = SRGBColorSpace;
    texture.anisotropy = 4;
    return { dark, light, accent, texture };
  }, []);
  useEffect(() => {
    invalidate();
    return () => materials.texture.dispose();
  }, [invalidate, materials]);
  const profile = useMemo(() => [
    [0, -1.5], [.52, -1.5], [.62, -1.43], [.65, -1.3], [.65, .55],
    [.63, .73], [.53, .88], [.4, .98], [.39, 1.23], [0, 1.23],
  ].map(([r, y]) => new Vector2(r, y)), []);
  return (
    <group rotation={[0, -Math.PI / 2, 0]}>
      <mesh>
        <latheGeometry args={[profile, 96]} />
        <meshPhysicalMaterial color={materials.light} roughness={.14} metalness={.15} transmission={.65} thickness={.25} clearcoat={1} />
      </mesh>
      <mesh position={[0, -.3, 0]}>
        <cylinderGeometry args={[.658, .658, 1.9, 96, 1, true]} />
        <meshStandardMaterial map={materials.texture} roughness={.42} />
      </mesh>
      <mesh position={[0, -1.32, 0]}>
        <cylinderGeometry args={[.56, .55, .16, 64]} />
        <meshStandardMaterial color={materials.light} roughness={.95} />
      </mesh>
      <mesh position={[0, 1.22, 0]}>
        <cylinderGeometry args={[.55, .55, .29, 96]} />
        <meshStandardMaterial color={materials.light} metalness={.92} roughness={.27} />
      </mesh>
      <mesh position={[0, 1.43, 0]}>
        <cylinderGeometry args={[.57, .57, .16, 96]} />
        <meshStandardMaterial color={materials.dark} roughness={.6} />
      </mesh>
      <mesh position={[0, 1.52, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <torusGeometry args={[.48, .012, 8, 64]} />
        <meshStandardMaterial color={materials.dark} roughness={.4} />
      </mesh>
    </group>
  );
}

export default function Vial360Scene({ resetKey, onReady }: { resetKey: number; onReady: () => void }) {
  return (
    <Canvas key={resetKey} frameloop="demand" dpr={[1, 1.5]} camera={{ position: [0, .3, 6.7], fov: 36 }} gl={{ antialias: true, alpha: true }} onCreated={({ gl }) => {
      gl.domElement.setAttribute("aria-hidden", "true");
      requestAnimationFrame(onReady);
    }}>
      <ambientLight intensity={1.1} />
      <directionalLight position={[3, 5, 4]} intensity={3} />
      <directionalLight position={[-4, 1, -3]} intensity={2} />
      <Environment resolution={128}>
        <Lightformer intensity={3} position={[3, 2, 3]} scale={[3, 6, 1]} />
        <Lightformer intensity={2} position={[-3, 1, 2]} scale={[2, 5, 1]} />
        <Lightformer intensity={2} position={[0, 4, -3]} scale={[5, 3, 1]} />
      </Environment>
      <Vial />
      <OrbitControls makeDefault enablePan={false} enableZoom={false} minPolarAngle={Math.PI / 3} maxPolarAngle={Math.PI * 2 / 3} rotateSpeed={.8} />
    </Canvas>
  );
}