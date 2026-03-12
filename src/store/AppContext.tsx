/* eslint-disable react-refresh/only-export-components */
import React, {
  createContext,
  useContext,
  useReducer,
  useEffect,
  useMemo,
} from "react";
import { nanoid } from "nanoid";
import type { Thread, Post, AppState, AppView } from "../types";
import { saveState, loadState } from "./storage";
import { extractText } from "../utils/textExtract";

// ─── Initial State ──────────────────────────────────────────────────────────

const DEFAULT_THREAD_ID = "default";

function createInitialState(): AppState {
  return {
    threads: [
      {
        id: DEFAULT_THREAD_ID,
        name: "Journal",
        createdAt: new Date().toISOString(),
      },
    ],
    posts: [],
    activeThreadId: DEFAULT_THREAD_ID,
    activeView: "thread",
    searchQuery: "",
    activeTags: [],
    newPostId: null,
  };
}

// ─── Actions ────────────────────────────────────────────────────────────────

export type Action =
  | { type: "LOAD"; state: AppState }
  | { type: "CREATE_THREAD"; name: string }
  | { type: "RENAME_THREAD"; id: string; name: string }
  | { type: "DELETE_THREAD"; id: string }
  | { type: "SET_ACTIVE_THREAD"; id: string }
  | { type: "CREATE_POST"; threadId: string; afterPostId?: string }
  | { type: "UPDATE_POST_CONTENT"; id: string; content: unknown[] }
  | { type: "DELETE_POST"; id: string }
  | { type: "TOGGLE_BOOKMARK"; id: string }
  | { type: "SET_POST_TAGS"; id: string; tags: string[] }
  | { type: "SET_VIEW"; view: AppView }
  | { type: "SET_SEARCH_QUERY"; query: string }
  | { type: "TOGGLE_ACTIVE_TAG"; tag: string }
  | { type: "CLEAR_ACTIVE_TAGS" }
  | { type: "CLEAR_NEW_POST_ID" };

// ─── Reducer ────────────────────────────────────────────────────────────────

function makeEmptyPost(threadId: string): Post {
  const now = new Date().toISOString();
  return {
    id: nanoid(),
    threadId,
    content: [],
    createdAt: now,
    updatedAt: now,
    tags: [],
    bookmarked: false,
  };
}

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case "LOAD":
      return { ...action.state, newPostId: null };

    case "CREATE_THREAD": {
      const thread: Thread = {
        id: nanoid(),
        name: action.name,
        createdAt: new Date().toISOString(),
      };
      return {
        ...state,
        threads: [...state.threads, thread],
        activeThreadId: thread.id,
        activeTags: [],
        searchQuery: "",
        activeView: "thread",
      };
    }

    case "RENAME_THREAD":
      return {
        ...state,
        threads: state.threads.map((t) =>
          t.id === action.id ? { ...t, name: action.name } : t,
        ),
      };

    case "DELETE_THREAD": {
      if (state.threads.length <= 1) return state;
      const threads = state.threads.filter((t) => t.id !== action.id);
      const posts = state.posts.filter((p) => p.threadId !== action.id);
      const activeThreadId =
        state.activeThreadId === action.id
          ? threads[0].id
          : state.activeThreadId;
      return { ...state, threads, posts, activeThreadId };
    }

    case "SET_ACTIVE_THREAD":
      return {
        ...state,
        activeThreadId: action.id,
        activeView: "thread",
        activeTags: [],
        searchQuery: "",
      };

    case "CREATE_POST": {
      const post = makeEmptyPost(action.threadId);
      const posts = [...state.posts];
      if (action.afterPostId) {
        const idx = posts.findIndex((p) => p.id === action.afterPostId);
        posts.splice(idx !== -1 ? idx + 1 : posts.length, 0, post);
      } else {
        posts.push(post);
      }
      return { ...state, posts, newPostId: post.id };
    }

    case "UPDATE_POST_CONTENT":
      return {
        ...state,
        posts: state.posts.map((p) =>
          p.id === action.id
            ? {
                ...p,
                content: action.content as Post["content"],
                updatedAt: new Date().toISOString(),
              }
            : p,
        ),
      };

    case "DELETE_POST":
      return { ...state, posts: state.posts.filter((p) => p.id !== action.id) };

    case "TOGGLE_BOOKMARK":
      return {
        ...state,
        posts: state.posts.map((p) =>
          p.id === action.id ? { ...p, bookmarked: !p.bookmarked } : p,
        ),
      };

    case "SET_POST_TAGS":
      return {
        ...state,
        posts: state.posts.map((p) =>
          p.id === action.id ? { ...p, tags: action.tags } : p,
        ),
      };

    case "SET_VIEW":
      return {
        ...state,
        activeView: action.view,
        activeTags: [],
        searchQuery: "",
      };

    case "SET_SEARCH_QUERY":
      return { ...state, searchQuery: action.query };

    case "TOGGLE_ACTIVE_TAG": {
      const activeTags = state.activeTags.includes(action.tag)
        ? state.activeTags.filter((t) => t !== action.tag)
        : [...state.activeTags, action.tag];
      return { ...state, activeTags };
    }

    case "CLEAR_ACTIVE_TAGS":
      return { ...state, activeTags: [] };

    case "CLEAR_NEW_POST_ID":
      return { ...state, newPostId: null };

    default:
      return state;
  }
}

// ─── Context ────────────────────────────────────────────────────────────────

interface AppContextValue {
  state: AppState;
  dispatch: React.Dispatch<Action>;
  /** Posts for the current view (filtered + sorted). */
  activeThreadPosts: Post[];
  /** All posts in the active thread, unfiltered (for timeline). */
  allThreadPosts: Post[];
  /** All unique tags used in posts of the active thread. */
  allTags: string[];
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, null, () => {
    const saved = loadState();
    const initial = createInitialState();
    if (!saved) return initial;
    return { ...initial, ...saved, newPostId: null };
  });

  useEffect(() => {
    saveState(state);
  }, [state]);

  const activeThreadPosts = useMemo(() => {
    let posts: Post[];
    if (state.activeView === "bookmarks") {
      posts = state.posts.filter((p) => p.bookmarked);
    } else {
      posts = state.posts.filter((p) => p.threadId === state.activeThreadId);
    }

    if (state.activeTags.length > 0) {
      posts = posts.filter((p) =>
        state.activeTags.every((tag) => p.tags.includes(tag)),
      );
    }

    if (state.searchQuery.trim()) {
      const q = state.searchQuery.toLowerCase();
      posts = posts.filter((p) => {
        const text = extractText(p.content).toLowerCase();
        return (
          text.includes(q) || p.tags.some((t) => t.toLowerCase().includes(q))
        );
      });
    }

    return [...posts].sort(
      (a, b) =>
        new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
    );
  }, [
    state.posts,
    state.activeThreadId,
    state.activeView,
    state.activeTags,
    state.searchQuery,
  ]);

  const allThreadPosts = useMemo(() => {
    return [
      ...state.posts.filter((p) => p.threadId === state.activeThreadId),
    ].sort(
      (a, b) =>
        new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
    );
  }, [state.posts, state.activeThreadId]);

  const allTags = useMemo(() => {
    const tagSet = new Set<string>();
    state.posts
      .filter((p) => p.threadId === state.activeThreadId)
      .forEach((p) => p.tags.forEach((t) => tagSet.add(t)));
    return Array.from(tagSet).sort();
  }, [state.posts, state.activeThreadId]);

  return (
    <AppContext.Provider
      value={{ state, dispatch, activeThreadPosts, allThreadPosts, allTags }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}
