export interface Thread {
  id: string;
  name: string;
  createdAt: string;
}

export interface Post {
  id: string;
  threadId: string;
  content: any[]; // BlockNote Block[]
  createdAt: string;
  updatedAt: string;
  tags: string[];
  bookmarked: boolean;
}

export type AppView = "thread" | "bookmarks";

export interface AppState {
  threads: Thread[];
  posts: Post[];
  activeThreadId: string;
  activeView: AppView;
  searchQuery: string;
  activeTags: string[];
  newPostId: string | null;
}
