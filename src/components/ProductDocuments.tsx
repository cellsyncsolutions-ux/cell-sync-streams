import { useCallback, useEffect, useRef, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { FileText, Trash2, Upload } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useLanguage } from "@/i18n/LanguageContext";

type Doc = {
  id: string;
  title: string;
  file_path: string;
  file_size: number | null;
  created_at: string;
  batch_number: string | null;
  test_date: string | null;
};

const ProductDocuments = ({ productId }: { productId: string }) => {
  const { user } = useAuth();
  const { lang } = useLanguage();
  const es = lang === "es";
  const [isAdmin, setIsAdmin] = useState(false);
  const [docs, setDocs] = useState<Doc[]>([]);
  const [loadingDocs, setLoadingDocs] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [uploading, setUploading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const [batch, setBatch] = useState("");
  const [testDate, setTestDate] = useState("");
  const [saving, setSaving] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoadingDocs(true);
    setLoadError(false);
    const { data, error } = await supabase
      .from("product_documents")
      .select("id,title,file_path,file_size,created_at,batch_number,test_date")
      .eq("product_id", productId)
      .order("test_date", { ascending: false, nullsFirst: false })
      .order("created_at", { ascending: false });
    setDocs(data ?? []);
    setLoadError(!!error);
    setLoadingDocs(false);
  }, [productId]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (!user) {
      setIsAdmin(false);
      return;
    }
    supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", user.id)
      .then(({ data }) => setIsAdmin(!!data?.some((r) => r.role === "admin")));
  }, [user]);

  const openDoc = async (path: string) => {
    // iOS Safari blocks window.open called after an await, so open synchronously first.
    const win = window.open("", "_blank");
    const { data, error } = await supabase.storage
      .from("product-documents")
      .createSignedUrl(path, 60 * 10);
    if (error || !data?.signedUrl) {
      win?.close();
      toast.error(es ? "No se pudo abrir el documento" : "Could not open document");
      return;
    }
    if (win && !win.closed) {
      win.opener = null;
      win.location.href = data.signedUrl;
    } else {
      const a = document.createElement("a");
      a.href = data.signedUrl;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      document.body.appendChild(a);
      a.click();
      a.remove();
    }
  };


  const handleUpload = async (file: File) => {
    if (file.type !== "application/pdf") {
      toast.error("Please upload a PDF file");
      return;
    }
    if (file.size > 20 * 1024 * 1024) {
      toast.error("File must be under 20MB");
      return;
    }
    setUploading(true);
    const path = `${productId}/${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
    const { error: upErr } = await supabase.storage
      .from("product-documents")
      .upload(path, file, { contentType: "application/pdf" });
    if (upErr) {
      setUploading(false);
      toast.error(upErr.message);
      return;
    }
    const { error: dbErr } = await supabase.from("product_documents").insert({
      product_id: productId,
      title: file.name.replace(/\.pdf$/i, "").slice(0, 120),
      file_path: path,
      file_size: file.size,
      uploaded_by: user?.id ?? null,
      batch_number: batch.trim() || null,
      test_date: testDate || null,
    });
    setUploading(false);
    if (dbErr) {
      toast.error(dbErr.message);
      return;
    }
    toast.success("Test results uploaded");
    setBatch("");
    setTestDate("");
    load();
  };

  const handleDelete = async (doc: Doc) => {
    const { error } = await supabase.from("product_documents").delete().eq("id", doc.id);
    if (error) {
      toast.error(error.message);
      return;
    }
    await supabase.storage.from("product-documents").remove([doc.file_path]);
    toast.success("Document removed");
    load();
  };

  const saveMetadata = async (event: React.FormEvent<HTMLFormElement>, doc: Doc) => {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    setSaving(doc.id);
    const { error } = await supabase.from("product_documents").update({
      batch_number: String(fields.get("batch") || "").trim().slice(0, 120) || null,
      test_date: String(fields.get("date") || "") || null,
    }).eq("id", doc.id);
    setSaving(null);
    if (error) toast.error(error.message);
    else { toast.success(es ? "Datos guardados" : "Test details saved"); void load(); }
  };

  return (
    <section id="test-results" className="mt-6 border-t border-border pt-6 scroll-mt-48">
      <h2 className="text-sm font-bold uppercase mb-3">{es ? "Resultados de pruebas y COAs" : "Test Results & COAs"}</h2>
      {loadingDocs ? (
        <p role="status" className="text-sm text-muted-foreground">{es ? "Cargando resultados de pruebas…" : "Loading test results…"}</p>
      ) : loadError ? (
        <div role="alert" className="mb-3 text-sm">
          <p>{es ? "No se pudieron cargar los resultados de pruebas." : "Test results could not be loaded."}</p>
          <Button variant="outline" className="mt-2 min-h-11" onClick={() => void load()}>{es ? "Reintentar" : "Try again"}</Button>
        </div>
      ) : docs.length === 0 ? (
        <div className="rounded-md border border-border bg-secondary/40 p-4 text-sm mb-3">
          <p>{es ? "No hay resultados publicados para este producto." : "No test results published for this product yet."}</p>
          <a className="inline-flex items-center min-h-11 font-semibold underline underline-offset-4" href="mailto:support@cellsyncsolutions.com">
            {es ? "Contacta con nosotros para consultar los resultados antes de comprar" : "Contact us about test results before purchasing"}
          </a>
        </div>
      ) : (
        <ul className="space-y-2 mb-3">
          {docs.map((d, index) => (
            <li key={d.id} className="border-b border-border py-3">
              {index === 0 && <p className="text-xs font-semibold text-primary mb-2">{es ? "Resultado más reciente" : "Latest result"}</p>}
              <div className="flex items-start justify-between gap-3">
              <Button variant="ghost"
                onClick={() => openDoc(d.file_path)}
                className="h-auto min-h-11 min-w-0 justify-start px-0 whitespace-normal text-left"
              >
                <FileText className="h-4 w-4 shrink-0" />
                <span className="break-words">{d.title}</span>
              </Button>
              {isAdmin && (
                <Button variant="ghost" size="icon"
                  onClick={() => handleDelete(d)}
                  aria-label={`Delete ${d.title}`}
                  className="text-muted-foreground hover:text-destructive transition-smooth"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              )}
              </div>
              <p className="text-xs text-muted-foreground flex flex-wrap gap-x-4 gap-y-1">
                {d.batch_number && <span>{es ? "Lote" : "Batch"}: {d.batch_number}</span>}
                {d.test_date && <span>{es ? "Fecha de prueba" : "Test date"}: {new Date(`${d.test_date}T12:00:00`).toLocaleDateString(es ? "es-US" : "en-US")}</span>}
              </p>
              {isAdmin && <form onSubmit={(e) => void saveMetadata(e, d)} className="grid gap-2 sm:grid-cols-2 mt-3">
                <div><Label htmlFor={`batch-${d.id}`}>Batch number</Label><Input id={`batch-${d.id}`} name="batch" defaultValue={d.batch_number || ""} maxLength={120} /></div>
                <div><Label htmlFor={`date-${d.id}`}>Test date</Label><Input id={`date-${d.id}`} name="date" type="date" defaultValue={d.test_date || ""} /></div>
                <Button type="submit" variant="outline" size="sm" disabled={saving === d.id}>Save test details</Button>
              </form>}
            </li>
          ))}
        </ul>
      )}

      {isAdmin && (
        <>
          <div className="grid gap-3 sm:grid-cols-2 mb-3">
            <div><Label htmlFor="upload-batch">Batch number (optional)</Label><Input id="upload-batch" value={batch} maxLength={120} onChange={(e) => setBatch(e.target.value)} /></div>
            <div><Label htmlFor="upload-test-date">Test date (optional)</Label><Input id="upload-test-date" type="date" value={testDate} onChange={(e) => setTestDate(e.target.value)} /></div>
          </div>
          <input
            ref={inputRef}
            type="file"
            accept="application/pdf"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) handleUpload(f);
              e.target.value = "";
            }}
          />
          <Button variant="outline" size="sm" disabled={uploading} onClick={() => inputRef.current?.click()}>
            <Upload className="h-4 w-4 mr-2" />
            {uploading ? "Uploading…" : "Upload PDF test results"}
          </Button>
        </>
      )}
    </section>
  );
};

export default ProductDocuments;