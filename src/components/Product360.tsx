import { Component, lazy, Suspense, useState, type ReactNode } from "react";
import { RotateCcw, Rotate3D } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/i18n/LanguageContext";
import vialPhoto from "@/assets/bpc-157-vial.jpg.asset.json";

const Vial360Scene = lazy(() => import("./Vial360Scene"));

class ViewerFallback extends Component<{ children: ReactNode; fallback: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? this.props.fallback : this.props.children; }
}

export default function Product360() {
  const { lang } = useLanguage();
  const [resetKey, setResetKey] = useState(0);
  const [ready, setReady] = useState(false);
  const spanish = lang === "es";
  const photo = <img src={vialPhoto.url} alt="BPC-157 5mg — Cell Sync Solutions" className="h-full w-full object-contain" />;
  return (
    <section className="border-b bg-secondary/40 py-10 md:py-14" aria-labelledby="product-360-title">
      <div className="container text-center">
        <p className="text-sm font-semibold text-primary mb-2">360° · {spanish ? "Vista 3D" : "3D view"}</p>
        <h2 id="product-360-title" className="text-3xl font-bold">BPC-157</h2>
        <p className="mt-2 text-sm text-muted-foreground">Cell Sync Solutions · 5mg</p>
      </div>
      <div className="vial-360-stage relative w-full h-[360px] md:h-[440px] cursor-grab active:cursor-grabbing" data-scene-ready={ready || undefined} role="img" aria-label={spanish ? "Modelo 3D ilustrativo del vial BPC-157, vista de 360 grados" : "Illustrative 360-degree 3D model of the BPC-157 vial"} title={spanish ? "Arrastra para girar el vial" : "Drag to rotate the vial"}>
        <ViewerFallback fallback={photo}>
          <Suspense fallback={photo}>
            <Vial360Scene resetKey={resetKey} onReady={() => setReady(true)} />
          </Suspense>
        </ViewerFallback>
      </div>
      <div className="flex items-center justify-center gap-3">
        <Rotate3D className="h-5 w-5 text-primary" aria-hidden="true" />
        <span className="text-xs font-semibold text-muted-foreground">{spanish ? "SOLO PARA INVESTIGACIÓN" : "FOR RESEARCH USE ONLY"}</span>
        <Button variant="ghost" size="icon" className="h-11 w-11" aria-label={spanish ? "Restablecer vista" : "Reset view"} title={spanish ? "Restablecer vista" : "Reset view"} onClick={() => setResetKey(key => key + 1)}>
          <RotateCcw className="h-4 w-4" />
        </Button>
      </div>
    </section>
  );
}