import { useEffect, useMemo, useState, useCallback, useRef, memo } from "react";
import {
  CARDS,
  CATEGORY_META,
  SET_REWARDS,
  REWARDS,
  GEM_COST_PER_CARD,
  TRADER_DUPLICATES_PER_PACK,
  type Card,
  type CardCategory,
} from "@/data/cards";
import { LANGS, STRINGS, langPath, type Lang } from "@/i18n";
import { restoreAccount, restoreCardCount } from "@/undo";
import { buildMainPlan, compareWithFriend, computeTradeSuggestions, type Account, type FriendComparison } from "@/trades";
import {
  Search,
  Check,
  X,
  RotateCcw,
  Share2,
  Link as LinkIcon,
  Trophy,
  Sparkles,
  Filter,
  ChevronDown,
  Eye,
  Lock,
  Copy,
  CheckCheck,
  Shield,
  Wand2,
  PawPrint,
  Crown,
  ExternalLink,
  Languages,
  Pencil,
  Plus,
  Gem,
  ArrowRightLeft,
  Users,
  Download,
  Upload,
  Star,
  Package,
} from "lucide-react";

type Collection = Record<string, number>;
type FilterMode = "all" | "collected" | "missing";
type CategoryFilter = "all" | CardCategory;
type CopyStatus = "idle" | "copied" | "failed";

// Trader Shop only trades duplicates of the *same* card and never your last copy of that card.
function computeTraderPacks(
  collection: Collection,
  duplicatesPerPack: Record<CardCategory, number>
): Record<CardCategory, number> {
  const perCategory = {} as Record<CardCategory, number>;
  (Object.keys(CATEGORY_META) as CardCategory[]).forEach((cat) => (perCategory[cat] = 0));
  CARDS.forEach((card) => {
    const count = collection[card.id] || 0;
    if (count <= 1) return;
    perCategory[card.category] += Math.floor((count - 1) / duplicatesPerPack[card.category]);
  });
  return perCategory;
}

type UndoAction =
  | { type: "reset"; accountId: string; collection: Collection }
  | { type: "card"; accountId: string; cardId: string; count: number }
  | { type: "deleteAccount"; account: Account; index: number; wasActive: boolean; wasMain: boolean }
  | { type: "import"; accounts: Account[]; activeAccountId: string };

function isValidAccountsShape(value: unknown): value is Account[] {
  return (
    Array.isArray(value) &&
    value.length > 0 &&
    value.every(
      (a) =>
        a &&
        typeof a === "object" &&
        typeof (a as Account).id === "string" &&
        typeof (a as Account).name === "string" &&
        typeof (a as Account).collection === "object" &&
        (a as Account).collection !== null
    )
  );
}

const SEASON_1_ACCOUNTS_KEY = "coc-cards-accounts";
const ACCOUNTS_KEY = "coc-cards-s2-accounts";
const ACTIVE_ACCOUNT_KEY = "coc-cards-active-account";
const MAIN_ACCOUNT_KEY = "coc-cards-main-account";
const MAX_ACCOUNTS = 10;
const ONBOARDED_KEY = "coc-cards-onboarded";
const LANG_KEY = "coc-cards-lang";
const EVENT_END = new Date(2027, 0, 31, 23, 59, 59); // January 31, 2027, end of day

function loadLang(): Lang {
  const saved = localStorage.getItem(LANG_KEY);
  const fromPath = window.location.pathname.split("/")[1];
  const candidates = [fromPath, saved, ...navigator.languages.map((l) => l.slice(0, 2).toLowerCase())];
  return candidates.find((c): c is Lang => LANGS.some((l) => l === c)) ?? "en";
}

function daysUntil(date: Date): number {
  const ms = date.getTime() - Date.now();
  return Math.max(0, Math.ceil(ms / (1000 * 60 * 60 * 24)));
}

function makeAccountId(): string {
  return `acc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

const CARD_IDS = new Set(CARDS.map((c) => c.id));

function cleanCollection(collection: Record<string, unknown>): Collection {
  return Object.fromEntries(
    Object.entries(collection).filter(
      (entry): entry is [string, number] =>
        CARD_IDS.has(entry[0]) && Number.isInteger(entry[1]) && (entry[1] as number) > 0
    )
  );
}

function readAccounts(key: string): Account[] | null {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(key) ?? "null");
    if (!isValidAccountsShape(parsed)) return null;
    return parsed.map((a) => ({ ...a, collection: cleanCollection(a.collection) }));
  } catch {
    return null;
  }
}

// Season 1 accounts keep their id and name but start Season 2 empty.
// The Season 1 key is only read, never written, so that data stays intact.
function loadAccounts(): Account[] {
  const defaultName = `${STRINGS[loadLang()].accountDefaultName} 1`;
  return (
    readAccounts(ACCOUNTS_KEY) ??
    readAccounts(SEASON_1_ACCOUNTS_KEY)?.map((a) => ({ ...a, collection: {} })) ?? [
      { id: "account-1", name: defaultName, collection: {} },
    ]
  );
}

function loadActiveAccountId(accounts: Account[]): string {
  const saved = localStorage.getItem(ACTIVE_ACCOUNT_KEY);
  return saved && accounts.some((a) => a.id === saved) ? saved : accounts[0].id;
}

async function copyText(text: string): Promise<CopyStatus> {
  try {
    await navigator.clipboard.writeText(text);
    return "copied";
  } catch {
    return "failed";
  }
}

function encodeCollection(col: Collection): string {
  const entries = Object.entries(col).filter(([, v]) => v > 0);
  if (entries.length === 0) return "";
  return entries.map(([k, v]) => `${k}:${v}`).join(",");
}

function decodeCollection(str: string): Collection {
  const col: Record<string, number> = {};
  for (const part of str.split(",")) {
    const [id, count] = part.split(":");
    if (id && count) col[id] = parseInt(count, 10) || 0;
  }
  return cleanCollection(col);
}

export default function App() {
  const [accounts, setAccounts] = useState<Account[]>(() => loadAccounts());
  const [activeAccountId, setActiveAccountId] = useState<string>(() => loadActiveAccountId(loadAccounts()));
  const [search, setSearch] = useState("");
  const [filterMode, setFilterMode] = useState<FilterMode>("all");
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>("all");
  const [showShare, setShowShare] = useState(false);
  const [shareStatus, setShareStatus] = useState<CopyStatus>("idle");
  const [exportStatus, setExportStatus] = useState<CopyStatus>("idle");
  const [showImport, setShowImport] = useState(false);
  const [importText, setImportText] = useState("");
  const [importError, setImportError] = useState<string | null>(null);
  const [mainAccountId, setMainAccountId] = useState<string | null>(() => localStorage.getItem(MAIN_ACCOUNT_KEY));
  const [expandedCard, setExpandedCard] = useState<string | null>(null);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [undoAction, setUndoAction] = useState<UndoAction | null>(null);
  const undoTimerRef = useRef<number | null>(null);
  const [lang, setLang] = useState<Lang>(loadLang);
  const s = STRINGS[lang];

  useEffect(() => {
    localStorage.setItem(LANG_KEY, lang);
    document.documentElement.lang = lang;
    document.title = STRINGS[lang].pageTitle;
  }, [lang]);

  const changeLang = (next: Lang) => {
    setLang(next);
    window.history.replaceState(null, "", langPath(next) + window.location.hash);
  };

  const isSharedView = useMemo(() => {
    return window.location.hash.startsWith("#c=");
  }, []);

  const sharedCollection = useMemo<Collection>(() => {
    if (!isSharedView) return {};
    try {
      return decodeCollection(window.location.hash.slice(3));
    } catch {
      return {};
    }
  }, [isSharedView]);

  const daysLeft = daysUntil(EVENT_END);
  const eventEnded = Date.now() > EVENT_END.getTime();

  const activeAccount = useMemo(
    () => accounts.find((a) => a.id === activeAccountId) ?? accounts[0],
    [accounts, activeAccountId]
  );
  const collection = isSharedView ? sharedCollection : activeAccount.collection;

  useEffect(() => {
    if (!isSharedView) {
      localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
    }
  }, [accounts, isSharedView]);

  useEffect(() => {
    if (!isSharedView) {
      localStorage.setItem(ACTIVE_ACCOUNT_KEY, activeAccountId);
    }
  }, [activeAccountId, isSharedView]);

  useEffect(() => {
    if (isSharedView) return;
    if (mainAccountId && !accounts.some((a) => a.id === mainAccountId)) setMainAccountId(null);
  }, [accounts, mainAccountId, isSharedView]);

  useEffect(() => {
    if (isSharedView) return;
    if (mainAccountId) localStorage.setItem(MAIN_ACCOUNT_KEY, mainAccountId);
    else localStorage.removeItem(MAIN_ACCOUNT_KEY);
  }, [mainAccountId, isSharedView]);

  useEffect(() => {
    if (isSharedView) return;
    const onStorage = (e: StorageEvent) => {
      if (e.key === MAIN_ACCOUNT_KEY) setMainAccountId(e.newValue);
      if (e.key !== ACCOUNTS_KEY) return;
      const next = readAccounts(ACCOUNTS_KEY);
      if (!next) return;
      setAccounts(next);
      setActiveAccountId((prev) => (next.some((a) => a.id === prev) ? prev : next[0].id));
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [isSharedView]);

  useEffect(() => {
    const onHashChange = () => {
      if (isSharedView || window.location.hash.startsWith("#c=")) window.location.reload();
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, [isSharedView]);

  useEffect(() => {
    if (!isSharedView && !localStorage.getItem(ONBOARDED_KEY)) {
      setShowOnboarding(true);
    }
  }, [isSharedView]);

  const dismissOnboarding = useCallback(() => {
    setShowOnboarding(false);
    localStorage.setItem(ONBOARDED_KEY, "1");
  }, []);

  const updateActiveCollection = useCallback((updater: (prev: Collection) => Collection) => {
    if (isSharedView) return;
    setAccounts((prev) =>
      prev.map((a) => (a.id === activeAccountId ? { ...a, collection: updater(a.collection) } : a))
    );
  }, [isSharedView, activeAccountId]);

  const setCardCount = useCallback((cardId: string, count: number) => {
    updateActiveCollection((prev) => {
      const next = { ...prev };
      if (count <= 0) delete next[cardId];
      else next[cardId] = count;
      return next;
    });
  }, [updateActiveCollection]);

  const toggleCard = useCallback((cardId: string) => {
    if (isSharedView) return;
    const current = activeAccount.collection[cardId] || 0;
    updateActiveCollection((prev) => {
      const next = { ...prev };
      if (current === 0) next[cardId] = 1;
      else delete next[cardId];
      return next;
    });
    if (current > 1) {
      setUndoAction({ type: "card", accountId: activeAccount.id, cardId, count: current });
      if (undoTimerRef.current) window.clearTimeout(undoTimerRef.current);
      undoTimerRef.current = window.setTimeout(() => setUndoAction(null), 5000);
    }
  }, [isSharedView, activeAccount, updateActiveCollection]);

  const resetCollection = useCallback(() => {
    if (Object.keys(activeAccount.collection).length === 0) return;
    setUndoAction({ type: "reset", accountId: activeAccount.id, collection: activeAccount.collection });
    setAccounts((prev) => prev.map((a) => (a.id === activeAccount.id ? { ...a, collection: {} } : a)));
    if (undoTimerRef.current) window.clearTimeout(undoTimerRef.current);
    undoTimerRef.current = window.setTimeout(() => setUndoAction(null), 5000);
  }, [activeAccount]);

  const undoLastAction = useCallback(() => {
    if (!undoAction) return;
    if (undoAction.type === "reset") {
      const { accountId, collection: snapshot } = undoAction;
      setAccounts((prev) => prev.map((a) => (a.id === accountId ? { ...a, collection: snapshot } : a)));
    } else if (undoAction.type === "card") {
      const { accountId, cardId, count } = undoAction;
      setAccounts((prev) => restoreCardCount(prev, accountId, cardId, count));
    } else if (undoAction.type === "deleteAccount") {
      const { account, index, wasActive, wasMain } = undoAction;
      setAccounts((prev) => restoreAccount(prev, account, index));
      if (wasActive) setActiveAccountId(account.id);
      if (wasMain) setMainAccountId(account.id);
    } else {
      setAccounts(undoAction.accounts);
      setActiveAccountId(undoAction.activeAccountId);
    }
    setUndoAction(null);
    if (undoTimerRef.current) window.clearTimeout(undoTimerRef.current);
  }, [undoAction]);

  const addAccount = useCallback(() => {
    setAccounts((prev) => {
      if (prev.length >= MAX_ACCOUNTS) return prev;
      const id = makeAccountId();
      const next = [...prev, { id, name: `${s.accountDefaultName} ${prev.length + 1}`, collection: {} }];
      setActiveAccountId(id);
      return next;
    });
  }, [s.accountDefaultName]);

  const toggleMainAccount = useCallback((id: string) => {
    setMainAccountId((prev) => (prev === id ? null : id));
  }, []);

  const renameAccount = useCallback((id: string, name: string) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    setAccounts((prev) => prev.map((a) => (a.id === id ? { ...a, name: trimmed } : a)));
  }, []);

  const deleteAccount = useCallback((id: string) => {
    const index = accounts.findIndex((a) => a.id === id);
    if (accounts.length <= 1 || index === -1) return;
    const account = accounts[index];
    const wasActive = activeAccountId === id;
    const wasMain = mainAccountId === id;
    const remaining = accounts.filter((a) => a.id !== id);
    setAccounts(remaining);
    setUndoAction({ type: "deleteAccount", account, index, wasActive, wasMain });
    if (undoTimerRef.current) window.clearTimeout(undoTimerRef.current);
    undoTimerRef.current = window.setTimeout(() => setUndoAction(null), 5000);
    if (wasActive) setActiveAccountId(remaining[0].id);
  }, [accounts, activeAccountId, mainAccountId]);

  const shareUrl = useMemo(() => {
    const encoded = encodeCollection(collection);
    return encoded
      ? `${window.location.origin}/#c=${encoded}`
      : `${window.location.origin}/`;
  }, [collection]);

  const copyShareLink = useCallback(async () => {
    setShareStatus(await copyText(shareUrl));
    setTimeout(() => setShareStatus("idle"), 2000);
  }, [shareUrl]);

  const exportAccounts = useCallback(async () => {
    setExportStatus(await copyText(JSON.stringify(accounts, null, 2)));
    setTimeout(() => setExportStatus("idle"), 2000);
  }, [accounts]);

  const importAccounts = useCallback(() => {
    let parsed: unknown;
    try {
      parsed = JSON.parse(importText);
    } catch {
      setImportError(s.importInvalid);
      return;
    }
    if (!isValidAccountsShape(parsed)) {
      setImportError(s.importInvalid);
      return;
    }
    const next = parsed
      .slice(0, MAX_ACCOUNTS)
      .map((a) => ({ ...a, collection: cleanCollection(a.collection) }));
    setUndoAction({ type: "import", accounts, activeAccountId });
    if (undoTimerRef.current) window.clearTimeout(undoTimerRef.current);
    undoTimerRef.current = window.setTimeout(() => setUndoAction(null), 5000);
    setAccounts(next);
    setActiveAccountId(next[0].id);
    setShowImport(false);
    setImportText("");
    setImportError(null);
  }, [importText, accounts, activeAccountId, s.importInvalid]);

  const stats = useMemo(() => {
    const total = CARDS.length;
    const collected = Object.keys(collection).filter((k) => (collection[k] || 0) > 0).length;
    const duplicates = Object.entries(collection).reduce(
      (sum, [, count]) => sum + Math.max(0, count - 1),
      0
    );

    const byCategory: Record<CardCategory, { total: number; collected: number }> = {
      "common-equipment": { total: 0, collected: 0 },
      "epic-equipment": { total: 0, collected: 0 },
      pet: { total: 0, collected: 0 },
      hero: { total: 0, collected: 0 },
    };

    CARDS.forEach((card) => {
      byCategory[card.category].total++;
      if ((collection[card.id] || 0) > 0) byCategory[card.category].collected++;
    });

    return { total, collected, duplicates, byCategory };
  }, [collection]);

  const filteredCards = useMemo(() => {
    const list = CARDS.filter((card) => {
      if (categoryFilter !== "all" && card.category !== categoryFilter) return false;
      const term = search.trim().toLowerCase();
      if (term && !`${card.name} ${card.hero ?? ""}`.toLowerCase().includes(term)) return false;
      const count = collection[card.id] || 0;
      if (filterMode === "collected" && count === 0) return false;
      if (filterMode === "missing" && count > 0) return false;
      return true;
    });

    if (filterMode === "missing") {
      // Surface categories closest to completion first — most actionable for the player.
      return [...list].sort((a, b) => {
        const pctA = stats.byCategory[a.category].collected / stats.byCategory[a.category].total;
        const pctB = stats.byCategory[b.category].collected / stats.byCategory[b.category].total;
        return pctB - pctA;
      });
    }

    return list;
  }, [search, filterMode, categoryFilter, collection, stats]);

  const nextReward = useMemo(() => {
    return REWARDS.find((r) => stats.collected < r.count) || null;
  }, [stats.collected]);

  const gemCost = useMemo(() => {
    const prices = GEM_COST_PER_CARD;
    if (!prices) return null;
    const perCategory = {} as Record<CardCategory, number>;
    let total = 0;
    (Object.keys(CATEGORY_META) as CardCategory[]).forEach((cat) => {
      const missing = stats.byCategory[cat].total - stats.byCategory[cat].collected;
      const cost = missing * prices[cat];
      perCategory[cat] = cost;
      total += cost;
    });
    return { prices, perCategory, total };
  }, [stats]);

  const traderShop = useMemo(() => {
    if (!TRADER_DUPLICATES_PER_PACK) return null;
    const perCategory = computeTraderPacks(collection, TRADER_DUPLICATES_PER_PACK);
    const total = Object.values(perCategory).reduce((sum, n) => sum + n, 0);
    return { perCategory, total };
  }, [collection]);

  const familyStats = useMemo(() => {
    if (isSharedView || accounts.length < 2) return null;
    const unionIds = new Set<string>();
    accounts.forEach((a) =>
      Object.keys(a.collection).forEach((id) => {
        if (a.collection[id] > 0) unionIds.add(id);
      })
    );
    const missing = CARDS.filter((c) => !unionIds.has(c.id));
    return { total: CARDS.length, collected: unionIds.size, missing };
  }, [accounts, isSharedView]);

  const tradeSuggestions = useMemo(
    () => (isSharedView ? [] : computeTradeSuggestions(accounts, mainAccountId)),
    [accounts, isSharedView, mainAccountId]
  );

  const friendTrades = useMemo(
    () => (isSharedView ? compareWithFriend(activeAccount.collection, sharedCollection) : null),
    [isSharedView, activeAccount, sharedCollection]
  );

  const mainPriorityPlan = useMemo(
    () => (mainAccountId ? { swaps: buildMainPlan(accounts, mainAccountId) } : null),
    [accounts, mainAccountId]
  );

  const mainAccountForPlan = mainAccountId ? accounts.find((a) => a.id === mainAccountId) ?? null : null;

  const categoryIcons: Record<CardCategory, React.ReactNode> = {
    "common-equipment": <Shield className="w-4 h-4" />,
    "epic-equipment": <Wand2 className="w-4 h-4" />,
    pet: <PawPrint className="w-4 h-4" />,
    hero: <Crown className="w-4 h-4" />,
  };

  return (
    <div className="min-h-screen bg-[#0a0a12] text-white relative overflow-hidden">
      {/* Background effects */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/3 w-[600px] h-[600px] bg-amber-600/[0.06] rounded-full blur-[140px]" />
      </div>

      {/* Header */}
      <header className="relative z-10 border-b border-white/5 bg-[#0a0a12]/80 backdrop-blur-md sm:sticky sm:top-0">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div>
              <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white">
                Clash of Clans Tracker
              </h1>
              <p className="text-xs text-white/50">
                {eventEnded
                  ? `${s.eventSubtitleActive}, ${s.eventEnded}`
                  : `${s.eventSubtitleActive}, ${daysLeft} ${daysLeft === 1 ? s.dayLeft : s.daysLeft}`}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <label className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/10 hover:bg-white/20 focus-within:ring-2 focus-within:ring-white/40 transition text-sm font-semibold">
                <Languages className="w-4 h-4" />
                <select
                  value={lang}
                  onChange={(e) => changeLang(e.target.value as Lang)}
                  aria-label={s.language}
                  className="bg-transparent outline-none cursor-pointer"
                >
                  {LANGS.map((l) => (
                    <option key={l} value={l} className="bg-[#0a0a12] text-white">
                      {l.toUpperCase()}
                    </option>
                  ))}
                </select>
              </label>
              {isSharedView ? (
                <a
                  href={window.location.pathname}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 transition text-sm font-semibold"
                >
                  <Eye className="w-4 h-4" />
                  {s.myCollection}
                </a>
              ) : (
                <>
                  <button
                    onClick={() => setShowShare(!showShare)}
                    aria-label={s.share}
                    aria-expanded={showShare}
                    className="flex items-center gap-2 px-3 sm:px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 transition text-sm font-semibold"
                  >
                    <Share2 className="w-4 h-4" />
                    <span className="hidden sm:inline">{s.share}</span>
                  </button>
                  <button
                    onClick={exportAccounts}
                    aria-label={exportStatus === "idle" ? s.exportAll : exportStatus === "copied" ? s.copied : s.copyFailed}
                    title={s.exportHint}
                    className="flex items-center gap-2 px-3 sm:px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 transition text-sm font-semibold"
                  >
                    {exportStatus === "copied" ? <CheckCheck className="w-4 h-4" /> : <Download className="w-4 h-4" />}
                    <span className={exportStatus === "idle" ? "hidden sm:inline" : ""}>
                      {exportStatus === "idle" ? s.exportAll : exportStatus === "copied" ? s.copied : s.copyFailed}
                    </span>
                  </button>
                  <button
                    onClick={() => setShowImport(!showImport)}
                    aria-label={s.importAll}
                    aria-expanded={showImport}
                    title={s.importHint}
                    className="flex items-center gap-2 px-3 sm:px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 transition text-sm font-semibold"
                  >
                    <Upload className="w-4 h-4" />
                    <span className="hidden sm:inline">{s.importAll}</span>
                  </button>
                  <button
                    onClick={resetCollection}
                    aria-label={s.reset}
                    className="flex items-center gap-2 px-3 sm:px-4 py-2 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 transition text-sm font-semibold"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span className="hidden sm:inline">{s.reset}</span>
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Account tabs */}
          {!isSharedView && (
            <AccountTabs
              accounts={accounts}
              activeId={activeAccountId}
              mainId={mainAccountId}
              s={s}
              onSelect={setActiveAccountId}
              onAdd={addAccount}
              onRename={renameAccount}
              onDelete={deleteAccount}
              onToggleMain={toggleMainAccount}
            />
          )}

          {/* Share bar */}
          {showShare && !isSharedView && (
            <div className="mt-4 flex items-center gap-2 p-3 rounded-lg bg-white/5 border border-white/10">
              <LinkIcon className="w-4 h-4 text-white/40 shrink-0" />
              <input
                readOnly
                value={shareUrl}
                aria-label={s.share}
                onFocus={(e) => e.target.select()}
                className="flex-1 bg-transparent text-sm text-white/70 outline-none min-w-0"
              />
              <button
                onClick={copyShareLink}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 text-sm font-semibold shrink-0"
              >
                {shareStatus === "copied" ? <CheckCheck className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                {shareStatus === "idle" ? s.copy : shareStatus === "copied" ? s.copied : s.copyFailed}
              </button>
            </div>
          )}

          {/* Import panel */}
          {showImport && !isSharedView && (
            <div className="mt-4 p-3 rounded-lg bg-white/5 border border-white/10">
              <p className="text-xs text-white/40 mb-2">{s.importHint}</p>
              <textarea
                value={importText}
                onChange={(e) => {
                  setImportText(e.target.value);
                  setImportError(null);
                }}
                placeholder={s.importPlaceholder}
                rows={4}
                className="w-full p-2 rounded-md bg-black/30 border border-white/10 text-xs text-white/70 outline-none focus:border-white/30 transition font-mono resize-y"
              />
              {importError && <p className="text-xs text-red-400 mt-2">{importError}</p>}
              <div className="flex items-center gap-2 mt-2">
                <button
                  onClick={importAccounts}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 text-sm font-semibold"
                >
                  <Upload className="w-4 h-4" />
                  {s.importAll}
                </button>
                <button
                  onClick={() => {
                    setShowImport(false);
                    setImportText("");
                    setImportError(null);
                  }}
                  className="px-3 py-1.5 rounded-md bg-white/5 hover:bg-white/10 text-white/50 text-sm font-semibold"
                >
                  {s.importCancel}
                </button>
              </div>
            </div>
          )}

          {isSharedView && (
            <div className="mt-4 flex items-center gap-2 px-4 py-2.5 rounded-lg bg-cyan-500/10 border border-cyan-500/20">
              <Eye className="w-4 h-4 text-cyan-400" />
              <p className="text-sm text-cyan-300">
                {s.sharedBanner}
              </p>
            </div>
          )}
        </div>
      </header>

      {/* Main content */}
      <main className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 py-6">
        {showOnboarding && (
          <div className="mb-6 flex items-center justify-between gap-3 px-4 py-3 rounded-lg bg-amber-500/10 border border-amber-500/20">
            <p className="text-sm text-amber-200">
              {s.onboardingTip}
            </p>
            <button
              onClick={dismissOnboarding}
              className="shrink-0 p-1 rounded-md hover:bg-white/10 text-amber-200/70 hover:text-amber-200 transition"
              aria-label={s.dismissTip}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {eventEnded && (
          <div className="mb-6 px-4 py-3 rounded-lg bg-white/5 border border-white/10">
            <p className="text-sm text-white/60">
              {s.eventEndedBanner}
            </p>
          </div>
        )}

        {friendTrades && (
          <FriendTrades
            s={s}
            accounts={accounts}
            activeAccount={activeAccount}
            onSelectAccount={setActiveAccountId}
            trades={friendTrades}
          />
        )}

        <section className="mb-6" aria-label={s.collectionProgress}>
          <div className="flex items-baseline justify-between gap-3 text-sm mb-2">
            <span className="font-bold text-white/90 whitespace-nowrap">
              {stats.collected}/{stats.total}
              <span className="text-amber-400 ml-2">{Math.round((stats.collected / stats.total) * 100)}%</span>
            </span>
            {nextReward && (
              <span className="text-xs text-white/60 text-right">
                {s.nextReward} ({nextReward.count}): {nextReward.emoji} {nextReward.name[lang]}
              </span>
            )}
          </div>
          <div className="h-2 rounded-full bg-white/5 overflow-hidden">
            <div
              className="h-full rounded-full bg-amber-500 transition-all duration-700 ease-out"
              style={{ width: `${(stats.collected / stats.total) * 100}%` }}
            />
          </div>
        </section>

        {/* Controls */}
        <section className="mb-6 space-y-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
              <input
                type="text"
                placeholder={s.searchPlaceholder}
                aria-label={s.searchPlaceholder}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-white/5 border border-white/10 text-sm placeholder:text-white/30 focus:outline-none focus:border-white/30 transition"
              />
            </div>

            <div className="flex gap-2">
              {(["all", "collected", "missing"] as FilterMode[]).map((mode) => (
                <button
                  key={mode}
                  onClick={() => setFilterMode(mode)}
                  aria-pressed={filterMode === mode}
                  className={`px-3 sm:px-4 py-2.5 rounded-lg text-sm font-semibold transition ${
                    filterMode === mode
                      ? "bg-white/15 text-white"
                      : "bg-white/5 text-white/50 hover:bg-white/10"
                  }`}
                >
                  {mode === "all" ? s.filterAll : mode === "collected" ? s.filterCollected : s.filterMissing}
                </button>
              ))}
            </div>
          </div>

          {/* Category chips */}
          <div className="flex gap-2 overflow-x-auto pb-1">
            <button
              onClick={() => setCategoryFilter("all")}
              className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition ${
                categoryFilter === "all" ? "bg-white/15 text-white" : "bg-white/5 text-white/50 hover:bg-white/10"
              }`}
            >
              {s.allCards}
            </button>
            {(Object.keys(CATEGORY_META) as CardCategory[]).map((cat) => {
              const meta = CATEGORY_META[cat];
              return (
                <button
                  key={cat}
                  onClick={() => setCategoryFilter(cat)}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition flex items-center gap-1.5 ${
                    categoryFilter === cat ? "bg-white/15 text-white" : "bg-white/5 text-white/50 hover:bg-white/10"
                  }`}
                >
                  <span style={{ color: meta.color }}>{categoryIcons[cat]}</span>
                  {meta.short[lang]}
                </button>
              );
            })}
          </div>
        </section>

        {/* Card grid */}
        <section>
          {filteredCards.length === 0 ? (
            <div className="text-center py-20 text-white/40">
              <Filter className="w-12 h-12 mx-auto mb-4 opacity-30" />
              <p>{s.noMatch}</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
              {filteredCards.map((card) => (
                <CardItem
                  key={card.id}
                  card={card}
                  count={collection[card.id] || 0}
                  isShared={isSharedView}
                  lang={lang}
                  onToggle={() => toggleCard(card.id)}
                  onSetCount={(n) => setCardCount(card.id, n)}
                  expanded={expandedCard === card.id}
                  onExpand={() => setExpandedCard(expandedCard === card.id ? null : card.id)}
                />
              ))}
            </div>
          )}
        </section>

        {/* Overall progress */}
        <section className="mt-8 mb-8">
          <div className="rounded-2xl bg-gradient-to-br from-white/[0.07] to-white/[0.02] border border-white/10 p-6 sm:p-8">
            <div className="flex items-center justify-between mb-6 flex-wrap gap-4">
              <div>
                <h2 className="text-lg font-bold text-white/90">{s.collectionProgress}</h2>
                <p className="text-sm text-white/50 mt-0.5">
                  {stats.collected} {s.cardsCollectedOf} {stats.total} {s.cardsCollectedSuffix}
                </p>
              </div>
              <div className="text-right">
                <div className="text-3xl font-black text-amber-400">
                  {Math.round((stats.collected / stats.total) * 100)}%
                </div>
                {stats.duplicates > 0 && (
                  <p className="text-xs text-white/40 mt-0.5">{stats.duplicates} {s.duplicatesForTrading}</p>
                )}
              </div>
            </div>

            {/* Progress bar */}
            <div className="relative h-4 rounded-full bg-white/5 overflow-hidden mb-6">
              <div
                className="absolute inset-y-0 left-0 rounded-full bg-amber-500 transition-all duration-700 ease-out"
                style={{ width: `${(stats.collected / stats.total) * 100}%` }}
              />
              {REWARDS.map((r) => (
                <div
                  key={r.count}
                  className="absolute top-0 bottom-0 w-0.5 bg-white/30"
                  style={{ left: `${(r.count / stats.total) * 100}%` }}
                  title={`${r.count}: ${r.name[lang]}`}
                />
              ))}
            </div>

            {/* Category progress */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              {(Object.keys(CATEGORY_META) as CardCategory[]).map((cat) => {
                const meta = CATEGORY_META[cat];
                const catStats = stats.byCategory[cat];
                const pct = catStats.total > 0 ? Math.round((catStats.collected / catStats.total) * 100) : 0;
                const complete = catStats.collected === catStats.total;
                return (
                  <div
                    key={cat}
                    className={`rounded-xl p-4 border transition cursor-pointer ${
                      categoryFilter === cat
                        ? "border-white/30 bg-white/10"
                        : "border-white/5 bg-white/[0.03] hover:bg-white/[0.06]"
                    }`}
                    onClick={() => setCategoryFilter(categoryFilter === cat ? "all" : cat)}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-bold flex items-center gap-1.5" style={{ color: meta.color }}>
                        {categoryIcons[cat]}
                        {meta.short[lang]}
                      </span>
                      {complete && <Check className="w-4 h-4 text-green-400" />}
                    </div>
                    <div className="flex items-baseline justify-between mb-2">
                      <span className="text-2xl font-black">
                        {catStats.collected}
                        <span className="text-sm text-white/40 font-normal">/{catStats.total}</span>
                      </span>
                      <span className="text-xs text-white/40">{pct}%</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-white/5 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-700"
                        style={{ width: `${pct}%`, backgroundColor: meta.color }}
                      />
                    </div>
                    {complete && (
                      <p className="text-xs text-green-400 mt-2 flex items-center gap-1">
                        <Trophy className="w-3 h-3" /> {SET_REWARDS[cat].emoji} {SET_REWARDS[cat].name[lang]}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Rewards tracker */}
        <section className="mb-8">
          <div className="rounded-2xl bg-gradient-to-br from-amber-500/[0.08] to-transparent border border-amber-500/20 p-6">
            <h3 className="text-sm font-bold text-amber-400 mb-4 flex items-center gap-2">
              <Sparkles className="w-4 h-4" /> {s.milestoneRewards}
            </h3>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
              {REWARDS.map((r) => {
                const earned = stats.collected >= r.count;
                const isNext = nextReward?.count === r.count;
                return (
                  <div
                    key={r.count}
                    className={`rounded-xl p-3 text-center border transition ${
                      earned
                        ? "border-green-500/30 bg-green-500/10"
                        : isNext
                        ? "border-amber-500/40 bg-amber-500/5 animate-pulse"
                        : "border-white/5 bg-white/[0.02]"
                    }`}
                  >
                    <div className="text-2xl mb-1">{r.emoji}</div>
                    <div className="text-xs font-bold text-white/80">{r.count}</div>
                    <div className="text-[10px] text-white/40 leading-tight mt-0.5">{r.name[lang]}</div>
                    {earned && <Check className="w-3 h-3 text-green-400 mx-auto mt-1" />}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* How to get more cards */}
        <section className="mb-8">
          <div className="rounded-2xl bg-gradient-to-br from-white/[0.07] to-white/[0.02] border border-white/10 p-6">
            <h3 className="text-sm font-bold text-white/90 mb-1">{s.moreCardsTitle}</h3>
            <p className="text-xs text-white/40 mb-4">{s.moreCardsSubtitle}</p>
            <ul className="space-y-2 text-sm text-white/60">
              <li>{s.moreCardsItem1}</li>
              <li>{s.moreCardsItem2}</li>
              <li>{s.moreCardsItem3}</li>
              <li>{s.moreCardsItem4}</li>
              <li>{s.moreCardsItem5}</li>
            </ul>
          </div>
        </section>

        {/* Trader Shop packs available */}
        {!isSharedView && traderShop && (
          <section className="mb-8">
            <div className="rounded-2xl bg-gradient-to-br from-amber-500/[0.08] to-transparent border border-amber-500/20 p-6">
              <h3 className="text-sm font-bold text-amber-400 mb-1 flex items-center gap-2">
                <Package className="w-4 h-4" /> {s.traderShopTitle}
              </h3>
              <p className="text-xs text-white/40 mb-4">{s.traderShopSubtitle}</p>
              {traderShop.total === 0 ? (
                <p className="text-sm text-white/40">{s.traderShopNone}</p>
              ) : (
                <>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {(Object.keys(CATEGORY_META) as CardCategory[]).map((cat) => {
                      const meta = CATEGORY_META[cat];
                      const count = traderShop.perCategory[cat];
                      const active = count > 0;
                      return (
                        <div
                          key={cat}
                          className={`rounded-xl p-3 border ${
                            active ? "border-white/5 bg-white/[0.03]" : "border-white/5 bg-white/[0.015] opacity-40"
                          }`}
                        >
                          <span
                            className="text-xs font-bold flex items-center gap-1.5"
                            style={{ color: active ? meta.color : undefined }}
                          >
                            {categoryIcons[cat]}
                            {meta.short[lang]}
                          </span>
                          <div className="mt-1.5 text-lg font-black text-white">{count}</div>
                        </div>
                      );
                    })}
                  </div>
                  <div className="flex items-center justify-between rounded-xl p-3 border border-amber-500/20 bg-amber-500/5 mt-3">
                    <span className="text-sm font-bold text-white/80">{s.gemCostTotal}</span>
                    <span className="text-xl font-black text-amber-300">{traderShop.total}</span>
                  </div>
                </>
              )}
            </div>
          </section>
        )}

        {/* Gem cost to complete collection */}
        {!isSharedView && gemCost && (
          <section className="mb-8">
            <div className="rounded-2xl bg-gradient-to-br from-cyan-500/[0.08] to-transparent border border-cyan-500/20 p-6">
              <h3 className="text-sm font-bold text-cyan-400 mb-1 flex items-center gap-2">
                <Gem className="w-4 h-4" /> {s.gemCostTitle}
              </h3>
              <p className="text-xs text-white/40 mb-4">{s.gemCostSubtitle}</p>
              {gemCost.total === 0 ? (
                <p className="text-sm text-green-400 flex items-center gap-1.5">
                  <Check className="w-4 h-4" /> {s.gemCostComplete}
                </p>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {(Object.keys(CATEGORY_META) as CardCategory[]).map((cat) => {
                    const meta = CATEGORY_META[cat];
                    const missing = stats.byCategory[cat].total - stats.byCategory[cat].collected;
                    return (
                      <div key={cat} className="rounded-xl p-3 border border-white/5 bg-white/[0.03]">
                        <span className="text-xs font-bold flex items-center gap-1.5" style={{ color: meta.color }}>
                          {categoryIcons[cat]}
                          {meta.short[lang]}
                        </span>
                        <div className="mt-1.5 flex items-baseline gap-1">
                          <span className="text-lg font-black text-white">{gemCost.perCategory[cat]}</span>
                          <Gem className="w-3 h-3 text-cyan-400" />
                        </div>
                        <p className="text-[10px] text-white/40 mt-0.5">{missing} × {gemCost.prices[cat]}</p>
                      </div>
                    );
                  })}
                  <div className="col-span-2 sm:col-span-4 flex items-center justify-between rounded-xl p-3 border border-cyan-500/20 bg-cyan-500/5 mt-1">
                    <span className="text-sm font-bold text-white/80">{s.gemCostTotal}</span>
                    <span className="text-xl font-black text-cyan-300 flex items-center gap-1.5">
                      {gemCost.total} <Gem className="w-4 h-4" />
                    </span>
                  </div>
                </div>
              )}
            </div>
          </section>
        )}

        {/* Family view: combined progress across all accounts */}
        {familyStats && (
          <section className="mb-8">
            <div className="rounded-2xl bg-gradient-to-br from-white/[0.07] to-white/[0.02] border border-white/10 p-6">
              <div className="flex items-center justify-between mb-1 flex-wrap gap-2">
                <h3 className="text-sm font-bold text-white/90 flex items-center gap-2">
                  <Users className="w-4 h-4 text-amber-400" /> {s.familyViewTitle}
                </h3>
                <span className="text-2xl font-black text-amber-400">
                  {Math.round((familyStats.collected / familyStats.total) * 100)}%
                </span>
              </div>
              <p className="text-xs text-white/40 mb-4">{s.familyViewSubtitle}</p>
              <div className="relative h-3 rounded-full bg-white/5 overflow-hidden mb-4">
                <div
                  className="absolute inset-y-0 left-0 rounded-full bg-amber-500 transition-all duration-700 ease-out"
                  style={{ width: `${(familyStats.collected / familyStats.total) * 100}%` }}
                />
              </div>
              <p className="text-xs text-white/50 mb-3">
                {familyStats.collected} {s.cardsCollectedOf} {familyStats.total} {s.cardsCollectedSuffix}
              </p>
              {familyStats.missing.length === 0 ? (
                <p className="text-sm text-green-400 flex items-center gap-1.5">
                  <Check className="w-4 h-4" /> {s.familyViewNoneMissing}
                </p>
              ) : (
                <>
                  <p className="text-xs text-white/40 mb-2">{s.familyViewMissingLabel}</p>
                  <div className="flex flex-wrap gap-1.5">
                    {familyStats.missing.map((card) => (
                      <span
                        key={card.id}
                        className="px-2 py-1 rounded-md bg-white/5 text-white/50 text-xs font-semibold"
                      >
                        {card.name}
                      </span>
                    ))}
                  </div>
                </>
              )}
            </div>
          </section>
        )}

        {/* Priority plan to finish the main account first */}
        {!isSharedView && accounts.length > 1 && (
          <section className="mb-8">
            <div className="rounded-2xl bg-gradient-to-br from-amber-500/[0.08] to-transparent border border-amber-400/25 p-6">
              <h3 className="text-sm font-bold text-amber-300 mb-1 flex items-center gap-2">
                <Star className="w-4 h-4" fill="currentColor" />
                {s.mainPlanTitle}
                {mainAccountForPlan && (
                  <span className="text-white/50 font-semibold">{mainAccountForPlan.name}</span>
                )}
              </h3>
              <p className="text-xs text-white/40 mb-4">{s.mainPlanSubtitle}</p>
              {!mainPriorityPlan || !mainAccountForPlan ? (
                <p className="text-sm text-white/40">{s.mainPlanNoMain}</p>
              ) : mainPriorityPlan.swaps.length === 0 ? (
                <p className="text-sm text-green-400 flex items-center gap-1.5">
                  <Check className="w-4 h-4" /> {s.mainPlanAllSet}
                </p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {mainPriorityPlan.swaps.map(({ give, take, other }, i) => (
                    <TradeOfferCard
                      key={`${give.id}-${take.id}-${i}`}
                      s={s}
                      requesting={take}
                      offering={give}
                      badge={
                        <div className="flex flex-col items-end gap-1">
                          <span className="text-[10px] font-semibold text-white/60">{other.name}</span>
                          <span className="px-2 py-0.5 rounded-full bg-green-500/15 text-green-300 text-[10px] font-bold">
                            {s.tradeFreeBadge}
                          </span>
                        </div>
                      }
                    />
                  ))}
                </div>
              )}
            </div>
          </section>
        )}

        {/* Trade suggestions between accounts */}
        {tradeSuggestions.some((pair) => pair.freeSwaps.length > 0) && (
          <section className="mb-8">
            <div className="rounded-2xl bg-gradient-to-br from-white/[0.07] to-white/[0.02] border border-white/10 p-6">
              <h3 className="text-sm font-bold text-white/90 mb-1 flex items-center gap-2">
                <ArrowRightLeft className="w-4 h-4 text-amber-400" /> {s.tradeSuggestionsTitle}
              </h3>
              <p className="text-xs text-white/40 mb-1">{s.tradeSuggestionsSubtitle}</p>
              <p className="text-xs text-cyan-300/70 mb-4 flex items-center gap-1.5">
                <Package className="w-3.5 h-3.5 shrink-0" /> {s.traderAltHint}
              </p>
              <div className="space-y-3">
                {tradeSuggestions
                  .filter((pair) => pair.freeSwaps.length > 0)
                  .map(({ a, b, freeSwaps }) => {
                  const isForMain = a.id === mainAccountId || b.id === mainAccountId;
                  return (
                    <div
                      key={`${a.id}-${b.id}`}
                      className={`rounded-xl p-3 border space-y-3 ${
                        isForMain ? "border-amber-400/40 bg-amber-500/[0.06]" : "border-white/5 bg-white/[0.03]"
                      }`}
                    >
                      <div className="flex items-center gap-2 text-sm font-bold">
                        <span className="text-white/90 flex items-center gap-1">
                          {a.name}
                          {a.id === mainAccountId && <Star className="w-3 h-3 text-amber-400" fill="currentColor" />}
                        </span>
                        <ArrowRightLeft className="w-3.5 h-3.5 text-white/30 shrink-0" />
                        <span className="text-white/90 flex items-center gap-1">
                          {b.name}
                          {b.id === mainAccountId && <Star className="w-3 h-3 text-amber-400" fill="currentColor" />}
                        </span>
                      </div>

                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-wide text-green-400 mb-1.5">
                          {s.freeSwapsLabel}
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {freeSwaps.map((swap, i) => (
                            <TradeOfferCard
                              key={i}
                              s={s}
                              requesting={swap.take}
                              offering={swap.give}
                              badge={
                                <span className="px-2 py-0.5 rounded-full bg-green-500/15 text-green-300 text-[10px] font-bold">
                                  {s.tradeFreeBadge}
                                </span>
                              }
                            />
                          ))}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* FAQ */}
        <section className="mb-8">
          <div className="rounded-2xl bg-gradient-to-br from-white/[0.07] to-white/[0.02] border border-white/10 p-6">
            <h3 className="text-sm font-bold text-white/90 mb-4">{s.faqTitle}</h3>
            <div className="space-y-4">
              {[1, 2, 3, 4, 5].map((n) => (
                <div key={n}>
                  <p className="text-sm font-bold text-white/80 mb-1">{s[`faqQ${n}`]}</p>
                  <p className="text-sm text-white/50">{s[`faqA${n}`]}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-white/5 mt-12">
        <div className="max-w-7xl mx-auto px-6 py-6 text-center">
          <p className="text-sm text-white/40">
            {s.footerTagline}
          </p>
          <p className="text-xs text-white/40 mt-1">
            {s.footerImagesFrom}{" "}
            <a
              href="https://clashofclans.fandom.com/wiki/Clash_of_Cards"
              target="_blank"
              rel="noopener noreferrer"
              className="text-cyan-400/60 hover:text-cyan-400 transition underline-offset-2 hover:underline"
            >
              {s.footerWiki}
            </a>
            {s.footerDisclaimer}
          </p>
          <p className="text-xs text-white/40 mt-1">
            {s.footerMadeBy} Breno Alvim ·{" "}
            <a
              href="https://github.com/obrenoalvim/clash-cards-tracker"
              target="_blank"
              rel="noopener noreferrer"
              className="text-cyan-400/60 hover:text-cyan-400 transition underline-offset-2 hover:underline"
            >
              {s.footerSourceCode}
            </a>
          </p>
        </div>
      </footer>

      {/* Undo toast */}
      {undoAction && (
        <div role="status" className="fixed bottom-4 left-1/2 -translate-x-1/2 w-max max-w-[calc(100vw-2rem)] z-20 flex items-center gap-3 px-4 py-3 rounded-lg bg-[#1a1a24] border border-white/15 shadow-xl">
          <p className="text-sm text-white/80">
            {undoAction.type === "reset"
              ? s.resetToast
              : undoAction.type === "card"
              ? s.cardUnmarkedToast
              : undoAction.type === "deleteAccount"
              ? s.accountDeletedToast
              : s.importedToast}
          </p>
          <button
            onClick={undoLastAction}
            className="text-sm font-semibold text-amber-300 hover:text-amber-200 transition"
          >
            {s.undo}
          </button>
        </div>
      )}
    </div>
  );
}

function AccountTabs({
  accounts,
  activeId,
  mainId,
  s,
  onSelect,
  onAdd,
  onRename,
  onDelete,
  onToggleMain,
}: {
  accounts: Account[];
  activeId: string;
  mainId: string | null;
  s: Record<string, string>;
  onSelect: (id: string) => void;
  onAdd: () => void;
  onRename: (id: string, name: string) => void;
  onDelete: (id: string) => void;
  onToggleMain: (id: string) => void;
}) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftName, setDraftName] = useState("");

  const startEditing = (account: Account) => {
    setEditingId(account.id);
    setDraftName(account.name);
  };

  const commitEditing = () => {
    if (editingId) onRename(editingId, draftName);
    setEditingId(null);
  };

  return (
    <div className="mt-3 flex items-center gap-2 overflow-x-auto pb-1">
      <Users className="w-4 h-4 text-white/30 shrink-0" />
      {accounts.map((account) => (
        <div
          key={account.id}
          className={`group flex items-center gap-1 pl-2 pr-1.5 py-1.5 rounded-lg text-sm font-semibold whitespace-nowrap transition border ${
            account.id === activeId
              ? "bg-white/15 text-white border-transparent"
              : "bg-white/5 text-white/50 hover:bg-white/10 border-transparent"
          } ${account.id === mainId ? "border-amber-400/50" : ""}`}
        >
          <button
            onClick={() => onToggleMain(account.id)}
            aria-label={s.markAsMain}
            title={s.markAsMain}
            className={`w-6 h-6 flex items-center justify-center transition ${
              account.id === mainId ? "text-amber-400" : "text-white/20 hover:text-amber-300"
            }`}
          >
            <Star className="w-3.5 h-3.5" fill={account.id === mainId ? "currentColor" : "none"} />
          </button>
          {editingId === account.id ? (
            <input
              autoFocus
              value={draftName}
              onChange={(e) => setDraftName(e.target.value)}
              onBlur={commitEditing}
              aria-label={s.renameAccount}
              onKeyDown={(e) => {
                if (e.key === "Enter") commitEditing();
                if (e.key === "Escape") setEditingId(null);
              }}
              className="bg-transparent border-b border-white/30 outline-none w-24 text-sm"
            />
          ) : (
            <button
              onClick={() => onSelect(account.id)}
              onDoubleClick={() => startEditing(account)}
              title={s.renameHint}
            >
              {account.name}
            </button>
          )}
          {account.id === activeId && editingId !== account.id && (
            <button
              onClick={() => startEditing(account)}
              aria-label={s.renameAccount}
              title={s.renameAccount}
              className="w-6 h-6 flex items-center justify-center transition text-white/40 hover:text-white"
            >
              <Pencil className="w-3 h-3" />
            </button>
          )}
          {accounts.length > 1 && (
            <button
              onClick={() => onDelete(account.id)}
              aria-label={s.deleteAccount}
              className={`w-6 h-6 flex items-center justify-center transition text-white/40 hover:text-red-400 ${
                account.id === activeId ? "" : "opacity-0 group-hover:opacity-100 focus-visible:opacity-100"
              }`}
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </div>
      ))}
      {accounts.length < MAX_ACCOUNTS && (
        <button
          onClick={onAdd}
          className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm font-bold bg-white/5 hover:bg-white/10 text-white/50 hover:text-white transition whitespace-nowrap"
        >
          <Plus className="w-3.5 h-3.5" />
          {s.addAccount}
        </button>
      )}
    </div>
  );
}

// Mirrors the in-game Trade Offer card: a "Requesting" image on the left, an
// "Offering" image on the right (omitted for gem-only entries), connected by
// an arrow, with a badge for the price or partner on the right.
function MiniCardImage({ card }: { card: Card }) {
  const [imgError, setImgError] = useState(false);
  const meta = CATEGORY_META[card.category];
  return (
    <div
      className="w-14 h-14 rounded-lg overflow-hidden flex items-center justify-center text-2xl shrink-0 border-2"
      style={{
        background: `radial-gradient(circle at center, ${meta.glow}, transparent 70%)`,
        borderColor: meta.color,
      }}
    >
      {!imgError ? (
        <img
          src={card.imageUrl}
          alt={card.name}
          onError={() => setImgError(true)}
          className="w-full h-full object-contain p-1"
          loading="lazy"
        />
      ) : (
        <span>{meta.icon}</span>
      )}
    </div>
  );
}

function TradeOfferCard({
  s,
  requesting,
  offering,
  badge,
}: {
  s: Record<string, string>;
  requesting: Card;
  offering: Card | null;
  badge: React.ReactNode;
}) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-2.5">
      <div className="flex flex-col items-center gap-1 w-16 shrink-0">
        <span className="text-[9px] font-bold uppercase tracking-wide text-white/40">{s.requestingLabel}</span>
        <MiniCardImage card={requesting} />
        <span className="text-[10px] text-white/60 text-center leading-tight truncate w-full">{requesting.name}</span>
      </div>
      {offering && (
        <>
          <ArrowRightLeft className="w-4 h-4 text-green-400 shrink-0" />
          <div className="flex flex-col items-center gap-1 w-16 shrink-0">
            <span className="text-[9px] font-bold uppercase tracking-wide text-white/40">{s.offeringLabel}</span>
            <MiniCardImage card={offering} />
            <span className="text-[10px] text-white/60 text-center leading-tight truncate w-full">{offering.name}</span>
          </div>
        </>
      )}
      <div className="ml-auto shrink-0">{badge}</div>
    </div>
  );
}

function FriendTrades({
  s,
  accounts,
  activeAccount,
  onSelectAccount,
  trades,
}: {
  s: Record<string, string>;
  accounts: Account[];
  activeAccount: Account;
  onSelectAccount: (id: string) => void;
  trades: FriendComparison;
}) {
  const isEmpty = Object.keys(activeAccount.collection).length === 0;
  const spares = [
    { label: s.friendHasForYou, cards: trades.theirSpares },
    { label: s.youHaveForFriend, cards: trades.mySpares },
  ].filter(({ cards }) => cards.length > 0);

  return (
    <section className="mb-6 rounded-2xl bg-gradient-to-br from-cyan-500/[0.08] to-transparent border border-cyan-400/25 p-4 sm:p-6">
      <div className="flex items-center justify-between gap-3 flex-wrap mb-1">
        <h2 className="text-sm font-bold text-cyan-300 flex items-center gap-2">
          <ArrowRightLeft className="w-4 h-4" /> {s.friendTradesTitle}
        </h2>
        {accounts.length > 1 && (
          <select
            value={activeAccount.id}
            onChange={(e) => onSelectAccount(e.target.value)}
            aria-label={s.friendTradesAccount}
            className="px-2 py-1.5 rounded-lg bg-[#1a1a24] border border-white/10 text-sm font-semibold max-w-full"
          >
            {accounts.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </select>
        )}
      </div>
      {isEmpty ? (
        <p className="text-sm text-white/60">{s.friendTradesEmpty}</p>
      ) : (
        <>
          <p className="text-xs text-white/60 mb-4">{s.friendTradesSubtitle}</p>
          {trades.swaps.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-4">
              {trades.swaps.map(({ give, take }) => (
                <TradeOfferCard
                  key={`${give.id}-${take.id}`}
                  s={s}
                  requesting={take}
                  offering={give}
                  badge={
                    <span className="px-2 py-0.5 rounded-full bg-green-500/15 text-green-300 text-[10px] font-bold">
                      {s.tradeFreeBadge}
                    </span>
                  }
                />
              ))}
            </div>
          )}
          {trades.swaps.length === 0 && <p className="text-sm text-white/60 mb-3">{s.friendTradesNone}</p>}
          {spares.map(({ label, cards }) => (
            <div key={label} className="mt-3">
              <p className="text-xs text-white/60 mb-1.5">{label}</p>
              <div className="flex flex-wrap gap-1.5">
                {cards.map((card) => (
                  <span key={card.id} className="px-2 py-1 rounded-md bg-white/5 text-white/70 text-xs font-semibold">
                    {card.name}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </>
      )}
    </section>
  );
}

const CardItem = memo(function CardItem({
  card,
  count,
  isShared,
  lang,
  onToggle,
  onSetCount,
  expanded,
  onExpand,
}: {
  card: Card;
  count: number;
  isShared: boolean;
  lang: Lang;
  onToggle: () => void;
  onSetCount: (n: number) => void;
  expanded: boolean;
  onExpand: () => void;
}) {
  const s = STRINGS[lang];
  const meta = CATEGORY_META[card.category];
  const has = count > 0;
  const duplicates = Math.max(0, count - 1);
  const [imgError, setImgError] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (isShared || e.target !== e.currentTarget) return;
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onToggle();
    }
  };

  return (
    <div
      onClick={isShared ? undefined : onToggle}
      onKeyDown={handleKeyDown}
      role={isShared ? undefined : "button"}
      tabIndex={isShared ? undefined : 0}
      aria-pressed={isShared ? undefined : has}
      aria-label={`${card.name}, ${has ? s.collected : s.missing}`}
      className={`relative rounded-xl border transition-all duration-300 overflow-hidden group focus:outline-none focus-visible:ring-2 focus-visible:ring-white/50 ${
        has ? "border-white/15" : "border-white/5"
      } ${expanded ? "ring-2 ring-white/30 z-10" : ""} ${isShared ? "" : "cursor-pointer active:scale-[0.98]"}`}
      style={{
        background: has
          ? `linear-gradient(135deg, ${meta.glow}, transparent)`
          : "rgba(255,255,255,0.02)",
      }}
    >
      {/* Category stripe */}
      <div
        className="absolute top-0 left-0 right-0 h-1"
        style={{ backgroundColor: meta.color, opacity: has ? 1 : 0.3 }}
      />

      {/* Card body */}
      <div className="p-3 pt-4">
        {/* Image / emoji art */}
        <div
          className={`relative aspect-square rounded-lg mb-2.5 flex items-center justify-center text-4xl transition-all overflow-hidden ${
            has ? "" : "grayscale opacity-30"
          }`}
          style={{
            background: has
              ? `radial-gradient(circle at center, ${meta.glow}, transparent 70%)`
              : "rgba(255,255,255,0.03)",
          }}
        >
          {!imgLoaded && !imgError && (
            <div className="absolute inset-0 bg-white/5 animate-pulse" />
          )}
          {!imgError ? (
            <img
              src={card.imageUrl}
              alt={card.name}
              onLoad={() => setImgLoaded(true)}
              onError={() => setImgError(true)}
              className={`w-full h-full object-contain p-1 transition-opacity duration-300 ${
                imgLoaded ? "opacity-100" : "opacity-0"
              }`}
              loading="lazy"
            />
          ) : (
            <span>{meta.icon}</span>
          )}
          {!has && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/40">
              <Lock className="w-6 h-6 text-white/40" />
            </div>
          )}
          {duplicates > 0 && (
            <span className="absolute top-1 right-1 px-1.5 py-0.5 rounded-md bg-black/60 text-[10px] leading-4 font-bold text-amber-300">
              x{count}
            </span>
          )}
        </div>

        {/* Name */}
        <h3 className={`text-sm font-bold leading-tight mb-1 ${has ? "text-white" : "text-white/40"}`}>
          {card.name}
        </h3>

        {/* Category + hero that uses the equipment */}
        <div className="mb-2.5 leading-tight">
          <span className="block text-[10px] font-semibold uppercase tracking-wide" style={{ color: meta.color }}>
            {meta.short[lang]}
          </span>
          <span className="block text-[10px] text-white/40 min-h-[1.25em]">{card.hero}</span>
        </div>

        {/* Expand button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onExpand();
          }}
          aria-expanded={expanded}
          aria-label={`${expanded ? s.hide : s.info}: ${card.name}`}
          className="w-full flex items-center justify-center gap-1 py-1 rounded-md bg-white/5 hover:bg-white/10 text-[10px] text-white/50 transition mb-2"
        >
          {expanded ? s.hide : s.info}
          <ChevronDown className={`w-3 h-3 transition-transform ${expanded ? "rotate-180" : ""}`} />
        </button>

        {expanded && (
          <>
            <p className="text-xs text-white/50 leading-relaxed mb-2 italic">
              {card.description[lang]}
            </p>
            <a
              href={card.wikiUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="flex items-center justify-center gap-1.5 py-1.5 mb-2 rounded-md bg-white/5 hover:bg-white/10 text-[10px] text-cyan-400 transition"
            >
              <ExternalLink className="w-3 h-3" />
              {s.viewOnWiki}
            </a>
          </>
        )}

        {/* Action buttons */}
        {!isShared && (
          <div className="flex gap-1.5">
            <button
              onClick={(e) => {
                e.stopPropagation();
                onToggle();
              }}
              className={`flex-1 flex items-center justify-center gap-1 py-2 rounded-lg text-xs font-bold transition ${
                has
                  ? "bg-green-500/15 text-green-400 hover:bg-green-500/25"
                  : "bg-white/5 text-white/40 hover:bg-white/10"
              }`}
            >
              {has ? <Check className="w-3.5 h-3.5" /> : <X className="w-3.5 h-3.5" />}
              {has ? s.have : s.missing}
            </button>
            {has && (
              <div className="flex gap-1">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onSetCount(count - 1);
                  }}
                  disabled={count <= 1}
                  aria-label={`${s.removeCopy}: ${card.name}`}
                  title={count <= 1 ? s.minusDisabledTitle : undefined}
                  className="w-7 h-7 flex items-center justify-center rounded-lg bg-white/5 hover:enabled:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed text-white/60 text-sm font-bold transition"
                >
                  −
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onSetCount(count + 1);
                  }}
                  aria-label={`${s.addCopy}: ${card.name}`}
                  className="w-7 h-7 flex items-center justify-center rounded-lg bg-white/5 hover:bg-white/10 text-white/60 text-sm font-bold transition"
                >
                  +
                </button>
              </div>
            )}
          </div>
        )}

        {isShared && (
          <div
            className={`w-full py-2 rounded-lg text-xs font-bold text-center ${
              has ? "bg-green-500/15 text-green-400" : "bg-white/5 text-white/40"
            }`}
          >
            {has ? s.collected : s.missing}
          </div>
        )}
      </div>
    </div>
  );
});
