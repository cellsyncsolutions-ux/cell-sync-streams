import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import AdminNav from "@/components/AdminNav";

const AdminMessages = () => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [openOnly, setOpenOnly] = useState(true);

  useEffect(() => {
    if (loading) return;
    if (!user) { navigate("/auth", { replace: true }); return; }
    supabase.from("user_roles").select("role").eq("user_id", user.id).then(({ data }) => setIsAdmin(!!data?.some((r) => r.role === "admin")));
  }, [user, loading, navigate]);

  const messages = useQuery({
    queryKey: ["admin-messages", openOnly],
    enabled: !!isAdmin,
    queryFn: async () => {
      let q = supabase.from("contact_submissions").select("*").order("created_at", { ascending: false }).order("id").limit(200);
      if (openOnly) q = q.eq("handled", false);
      const { data, error } = await q;
      if (error) throw error;
      return data;
    },
  });

  const refresh = () => queryClient.invalidateQueries({ queryKey: ["admin-messages"] });
  const setHandled = async (id: string, handled: boolean) => {
    const { error } = await supabase.from("contact_submissions").update({ handled }).eq("id", id);
    if (error) return toast.error(error.message);
    refresh();
  };
  const remove = async (id: string) => {
    if (!confirm("Delete this message? This can't be undone.")) return;
    const { error } = await supabase.from("contact_submissions").delete().eq("id", id);
    if (error) return toast.error(error.message);
    toast.success("Message deleted");
    refresh();
  };

  if (loading || isAdmin === null) return <main className="min-h-screen grid place-items-center">Loading…</main>;
  if (!isAdmin) {
    return (
      <main className="min-h-screen grid place-items-center px-4 text-center">
        <div>
          <h1 className="text-2xl font-bold mb-2">Admins only</h1>
          <p className="text-muted-foreground mb-6">Your account doesn't have admin access.</p>
          <Link to="/" className="text-primary hover:underline">← Back to home</Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-background">
      <div className="container py-8 md:py-10">
        <AdminNav title="Messages" />
        <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">Messages</h1>
            <p className="text-muted-foreground text-sm mt-1">Messages sent from the Contact page, newest first. Each one is also emailed to you.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant={openOnly ? "hero" : "outline"} onClick={() => setOpenOnly((v) => !v)} aria-pressed={openOnly}>
              {openOnly ? "Showing unanswered" : "Showing all"}
            </Button>
            <Button variant="outline" onClick={refresh} disabled={messages.isFetching}>Refresh</Button>
          </div>
        </div>

        {messages.isLoading && <p role="status" className="text-muted-foreground">Loading…</p>}
        {messages.isError && <p role="alert" className="text-destructive">Couldn't load messages. Try Refresh.</p>}
        {messages.data?.length === 0 && <p className="text-muted-foreground">{openOnly ? "No unanswered messages." : "No messages yet."}</p>}

        <ul className="space-y-3">
          {(messages.data ?? []).map((m) => (
            <li key={m.id} className={`rounded-lg border border-border bg-card p-4 ${m.handled ? "opacity-70" : ""}`}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-bold break-words">{m.name} <span className="font-normal text-muted-foreground">· {m.topic}{m.order_ref ? ` · order ${m.order_ref}` : ""}</span></p>
                  <p className="text-sm break-all">
                    <a href={`mailto:${m.email}?subject=${encodeURIComponent("Re: your message to Cell Sync Solutions")}`} className="text-primary underline">{m.email}</a>
                    <span className="text-muted-foreground"> · {new Date(m.created_at).toLocaleString()}</span>
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Button size="sm" variant="outline" onClick={() => setHandled(m.id, !m.handled)}>{m.handled ? "Mark unanswered" : "Mark answered"}</Button>
                  <Button size="sm" variant="ghost" aria-label={`Delete message from ${m.name}`} onClick={() => remove(m.id)}>
                    <Trash2 className="h-4 w-4 text-destructive" aria-hidden="true" />
                  </Button>
                </div>
              </div>
              <p className="mt-3 whitespace-pre-wrap break-words text-sm">{m.message}</p>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
};

export default AdminMessages;
