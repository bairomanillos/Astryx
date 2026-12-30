export type Comment = {
  id: string
  name: string
  text: string
  /* ISO date */
  createdAt: string
}

export type NewComment = {
  name: string
  text: string
  /* Hidden from people; only programs fill it in. */
  website: string
}

/* Several comments were sent within a minute. */
export class TooFastError extends Error {}

export interface CommentStore {
  /* False while comments stay in the visitor's own browser. */
  isShared: boolean
  list(projectSlug: string): Promise<Comment[]>
  /* Gives back the comment if it shows at once, or null if it waits for approval. */
  add(projectSlug: string, comment: NewComment): Promise<Comment | null>
  /* Only where visitors can take their own comments back. */
  remove?(projectSlug: string, id: string): Promise<void>
}

/* Comments kept by the site's own server, in worker/index.ts. */
const serverStore: CommentStore = {
  isShared: true,
  async list(projectSlug) {
    const answer = await fetch(`/api/comments?project=${encodeURIComponent(projectSlug)}`)
    if (!answer.ok) throw new Error(`Comments answered ${answer.status}`)
    return answer.json()
  },
  async add(projectSlug, comment) {
    const answer = await fetch('/api/comments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ project: projectSlug, ...comment }),
    })
    if (answer.status === 429) throw new TooFastError()
    if (!answer.ok) throw new Error(`Comments answered ${answer.status}`)
    return null
  },
}

/* Comments kept in the visitor's browser, for previews without a server. */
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
    write(
      projectSlug,
      read(projectSlug).filter((c) => c.id !== id),
    )
  },
}

/* `npm run build:preview` keeps comments in the browser. */
export const commentStore = import.meta.env.MODE === 'preview' ? browserStore : serverStore
