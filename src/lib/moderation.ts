import type { Comment } from './comments'

export type ModeratedComment = Comment & { project: string; isApproved: boolean }

export class ModerationError extends Error {
  status: number
  constructor(status: number) {
    super(`Moderation answered ${status}`)
    this.status = status
  }
}

async function ask(password: string, method: string, id = '') {
  const answer = await fetch(`/api/moderation${id && `/${encodeURIComponent(id)}`}`, {
    method,
    headers: { Authorization: `Bearer ${password}` },
  })
  if (!answer.ok) throw new ModerationError(answer.status)
  return answer.json()
}

export const listAll = (password: string): Promise<ModeratedComment[]> => ask(password, 'GET')
export const approve = (password: string, id: string) => ask(password, 'PUT', id)
export const remove = (password: string, id: string) => ask(password, 'DELETE', id)
