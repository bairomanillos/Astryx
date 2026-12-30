export type Comment = {
  id: string
  name: string
  text: string
  /* ISO date */
  createdAt: string
}

/*
 * Where comments are kept. The pages only know this shape, so connecting a
 * shared comment service means writing one more CommentStore and exporting it
 * as commentStore below.
 */
export interface CommentStore {
  /* False while comments stay in the visitor's own browser. */
  isShared: boolean
  list(projectSlug: string): Promise<Comment[]>
  add(projectSlug: string, comment: { name: string; text: string }): Promise<Comment>
  remove(projectSlug: string, id: string): Promise<void>
}

const key = (projectSlug: string) => `comments:${projectSlug}`

/* Keeps comments for this visit when the browser refuses storage. */
const memory = new Map<string, Comment[]>()

function read(projectSlug: string): Comment[] {
  const held = memory.get(projectSlug)
  if (held) return held
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(key(projectSlug)) ?? '[]')
    return Array.isArray(saved) ? (saved as Comment[]) : []
  } catch {
    return []
  }
}

function write(projectSlug: string, comments: Comment[]) {
  memory.set(projectSlug, comments)
  try {
    localStorage.setItem(key(projectSlug), JSON.stringify(comments))
  } catch {
    /* memory still has them */
  }
}

const browserStore: CommentStore = {
  isShared: false,
  async list(projectSlug) {
    return read(projectSlug)
  },
  async add(projectSlug, { name, text }) {
    const comment = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      name,
      text,
      createdAt: new Date().toISOString(),
    }
    write(projectSlug, [...read(projectSlug), comment])
    return comment
  },
  async remove(projectSlug, id) {
    write(projectSlug, read(projectSlug).filter((c) => c.id !== id))
  },
}

export const commentStore = browserStore
