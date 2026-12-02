import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { BookOpen, Eye, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";
import type { Article } from "@/domain/types";
import { useWorkspace } from "@/store/workspace";
import { PageHeader } from "@/components/app/badges";
import { timeAgo, shortId } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/knowledge")({
  validateSearch: (s: Record<string, unknown>): { id?: string; article?: string; tab?: string } => {
    const o: { id?: string; article?: string; tab?: string } = {};
    if (typeof s["id"] === "string") o.id = s["id"];
    if (typeof s["article"] === "string") o.article = s["article"];
    if (typeof s["tab"] === "string") o.tab = s["tab"];
    return o;
  },
  head: () => ({ meta: [{ title: "Knowledge base — SupportPilot AI" }, { name: "description", content: "Search, read and edit the help articles Copilot cites." }, { property: "og:title", content: "Knowledge base — SupportPilot AI" }, { property: "og:description", content: "Search, read and edit the help articles Copilot cites." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: KnowledgePage,
});

function KnowledgePage() {
  const { articles, saveArticle, deleteArticle } = useWorkspace();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("All");
  const [editing, setEditing] = useState<Article | null>(null);
  const categories = ["All", ...Array.from(new Set(articles.map((a) => a.category)))];
  const list = articles.filter((a) => (cat === "All" || a.category === cat) && (a.title + a.body).toLowerCase().includes(q.toLowerCase()));
  const selected = articles.find((a) => a.id === search.article) ?? list[0];

  const newArticle = () => setEditing({ id: shortId("k"), title: "", category: categories[1] ?? "General", body: "", updatedAt: new Date().toISOString(), views: 0 });
  const save = () => {
    if (!editing || !editing.title.trim() || !editing.body.trim()) { toast.error("Title and content are required"); return; }
    saveArticle({ ...editing, updatedAt: new Date().toISOString() });
    navigate({ to: ".", search: { article: editing.id } });
    setEditing(null);
    toast.success("Article saved");
  };

  return (
    <div>
      <PageHeader title="Knowledge base" description={`${articles.length} articles · Copilot cites these when drafting replies`} actions={<Button size="sm" onClick={newArticle}><Plus /> New article</Button>} />
      <div className="grid gap-4 p-4 md:p-6 lg:grid-cols-[320px_minmax(0,1fr)]">
        <div className="space-y-3">
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 size-4 text-muted-foreground" />
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search articles…" className="pl-8" aria-label="Search articles" />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {categories.map((c) => (
              <button key={c} onClick={() => setCat(c)} className={cn("rounded-full border px-2.5 py-0.5 text-xs", cat === c ? "border-primary bg-primary text-primary-foreground" : "bg-card text-muted-foreground hover:text-foreground")}>{c}</button>
            ))}
          </div>
          <ul className="divide-y rounded-lg border bg-card">
            {list.length === 0 && <li className="p-4 text-center text-sm text-muted-foreground">No articles match.</li>}
            {list.map((a) => (
              <li key={a.id}>
                <Link to="/knowledge" search={{ article: a.id }} className={cn("block px-3 py-2.5 hover:bg-muted/50", selected?.id === a.id && "bg-accent")}>
                  <div className="truncate text-sm font-medium">{a.title}</div>
                  <div className="text-xs text-muted-foreground">{a.category} · {a.views.toLocaleString()} views</div>
                </Link>
              </li>
            ))}
          </ul>
        </div>
        {selected ? (
          <article className="rounded-lg border bg-card">
            <div className="flex flex-col gap-2 border-b px-5 py-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0">
                <div className="text-xs font-medium text-primary">{selected.category}</div>
                <h2 className="text-lg font-semibold">{selected.title}</h2>
                <div className="mt-1 flex gap-3 text-xs text-muted-foreground"><span>Updated {timeAgo(selected.updatedAt)}</span><span className="inline-flex items-center gap-1"><Eye className="size-3" />{selected.views.toLocaleString()}</span></div>
              </div>
              <div className="flex shrink-0 gap-2">
                <Button size="sm" variant="outline" onClick={() => setEditing(selected)}><Pencil /> Edit</Button>
                <Button size="sm" variant="outline" aria-label="Delete article" onClick={() => { deleteArticle(selected.id); navigate({ to: ".", search: {} }); toast("Article deleted"); }}><Trash2 /></Button>
              </div>
            </div>
            <div className="max-w-prose space-y-3 px-5 py-4 text-sm leading-relaxed">
              {selected.body.split("\n\n").map((p, i) => <p key={i}>{p}</p>)}
            </div>
          </article>
        ) : (
          <div className="grid place-items-center rounded-lg border border-dashed p-10 text-sm text-muted-foreground"><BookOpen className="mb-2 size-6" />Select or create an article.</div>
        )}
      </div>
      <Dialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader><DialogTitle>{articles.some((a) => a.id === editing?.id) ? "Edit article" : "New article"}</DialogTitle></DialogHeader>
          {editing && (
            <div className="space-y-3">
              <Input aria-label="Title" placeholder="Title" value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} />
              <Input aria-label="Category" placeholder="Category" value={editing.category} onChange={(e) => setEditing({ ...editing, category: e.target.value })} />
              <Textarea aria-label="Content" placeholder="Write the article. Separate paragraphs with a blank line." className="min-h-56" value={editing.body} onChange={(e) => setEditing({ ...editing, body: e.target.value })} />
            </div>
          )}
          <DialogFooter><Button variant="outline" onClick={() => setEditing(null)}>Cancel</Button><Button onClick={save}>Save article</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
