import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search } from "lucide-react";
import { CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { products } from "@/data/products";
import { useLanguage } from "@/i18n/LanguageContext";
import { lowestPrice, matchesQuery } from "@/lib/catalog";

const SiteSearch = () => {
  const { lang } = useLanguage();
  const es = lang === "es";
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.key === "k" || e.key === "K") && (e.metaKey || e.ctrlKey)) { e.preventDefault(); setOpen((o) => !o); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const go = (path: string) => { setOpen(false); setQ(""); navigate(path); };
  const results = products.filter((p) => matchesQuery(p, q));
  const pages = [
    { label: es ? "Resultados de pruebas" : "Test results", path: "/test-results" },
    { label: es ? "Preguntas frecuentes" : "FAQ", path: "/faq" },
    { label: es ? "Recompensas" : "Rewards", path: "/rewards" },
    { label: es ? "Biblioteca de investigación" : "Research Library", path: "/research-library" },
    { label: es ? "Cumplimiento" : "Compliance", path: "/compliance" },
  ].filter((pg) => !q || pg.label.toLowerCase().includes(q.toLowerCase()));

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={es ? "Buscar productos" : "Search products"}
        className="flex items-center gap-2 rounded-md p-2 md:border md:border-navy-foreground/25 md:px-3 md:py-1.5 hover:text-primary transition-smooth normal-case tracking-normal font-medium"
      >
        <Search className="h-5 w-5 md:h-4 md:w-4" />
        <span className="hidden 2xl:inline text-sm">{es ? "Buscar" : "Search"}</span>
        <kbd className="hidden 2xl:inline text-[10px] opacity-60">Ctrl K</kbd>
      </button>
      <CommandDialog open={open} onOpenChange={setOpen} shouldFilter={false}>
        <CommandInput value={q} onValueChange={setQ} placeholder={es ? "Busca un producto, p. ej. BPC-157" : "Search a product, e.g. BPC-157"} />
        <CommandList>
          <CommandEmpty>{es ? "Sin resultados." : "No results found."}</CommandEmpty>
          {results.length > 0 && (
            <CommandGroup heading={es ? "Productos" : "Products"}>
              {results.map((p) => (
                <CommandItem key={p.id} value={p.id} onSelect={() => go(`/product/${p.id}`)} className="gap-3">
                  <img src={p.image} alt="" className="h-10 w-10 rounded object-cover" />
                  <span className="flex-1">{p.name}</span>
                  {lowestPrice(p) > 0 && <span className="text-xs text-muted-foreground">{es ? "desde" : "from"} ${lowestPrice(p)}</span>}
                </CommandItem>
              ))}
            </CommandGroup>
          )}
          {pages.length > 0 && (
            <CommandGroup heading={es ? "Páginas" : "Pages"}>
              {pages.map((pg) => (
                <CommandItem key={pg.path} value={pg.path} onSelect={() => go(pg.path)}>{pg.label}</CommandItem>
              ))}
            </CommandGroup>
          )}
        </CommandList>
      </CommandDialog>
    </>
  );
};

export default SiteSearch;
