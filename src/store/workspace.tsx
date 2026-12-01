import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { Article, Conversation, Customer, WorkspaceSettings } from "@/domain/types";
import * as seed from "@/data/seed";

interface State {
  conversations: Conversation[];
  articles: Article[];
  customers: Customer[];
  settings: WorkspaceSettings;
}

const KEY = "supportpilot-demo-v1";
const initial = (): State => ({
  conversations: seed.conversations,
  articles: seed.articles,
  customers: seed.customers,
  settings: seed.defaultSettings,
});

interface Ctx extends State {
  hydrated: boolean;
  updateConversation: (id: string, patch: Partial<Conversation> | ((c: Conversation) => Partial<Conversation>)) => void;
  saveArticle: (a: Article) => void;
  deleteArticle: (id: string) => void;
  updateSettings: (patch: Partial<WorkspaceSettings>) => void;
  resetDemo: () => void;
}

const WorkspaceContext = createContext<Ctx | null>(null);

export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>(initial);
  const [hydrated, setHydrated] = useState(false);
  const loaded = useRef(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setState({ ...initial(), ...(JSON.parse(raw) as Partial<State>) });
    } catch {
      /* corrupted demo state: fall back to seed */
    }
    loaded.current = true;
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (loaded.current) localStorage.setItem(KEY, JSON.stringify(state));
  }, [state]);

  const updateConversation = useCallback<Ctx["updateConversation"]>((id, patch) => {
    setState((s) => ({
      ...s,
      conversations: s.conversations.map((c) => (c.id === id ? { ...c, ...(typeof patch === "function" ? patch(c) : patch) } : c)),
    }));
  }, []);
  const saveArticle = useCallback((a: Article) => {
    setState((s) => ({
      ...s,
      articles: s.articles.some((x) => x.id === a.id) ? s.articles.map((x) => (x.id === a.id ? a : x)) : [a, ...s.articles],
    }));
  }, []);
  const deleteArticle = useCallback((id: string) => setState((s) => ({ ...s, articles: s.articles.filter((a) => a.id !== id) })), []);
  const updateSettings = useCallback((patch: Partial<WorkspaceSettings>) => setState((s) => ({ ...s, settings: { ...s.settings, ...patch } })), []);
  const resetDemo = useCallback(() => setState(initial()), []);

  const value = useMemo(
    () => ({ ...state, hydrated, updateConversation, saveArticle, deleteArticle, updateSettings, resetDemo }),
    [state, hydrated, updateConversation, saveArticle, deleteArticle, updateSettings, resetDemo],
  );
  return <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>;
}

export function useWorkspace() {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) throw new Error("useWorkspace must be used inside WorkspaceProvider");
  return ctx;
}
