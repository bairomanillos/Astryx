import type { Comment } from './comments'

export type ModeratedComment = Comment & { project: string; isApproved: boolean }
export type Message = { id: string; name: string; email: string; text: string; createdAt: string }

export class ModerationError extends Error {
  status: number
  constructor(status: number) {
    super(`Moderation answered ${status}`)
    this.status = status
  }
}

async function ask(password: string, method: string, path = '') {
  const answer = await fetch(`/api/moderation${path && `/${path}`}`, {
    method,
    headers: { Authorization: `Bearer ${password}` },
  })
  if (!answer.ok) throw new ModerationError(answer.status)
  return answer.json()
}

export const listAll = (password: string): Promise<ModeratedComment[]> => ask(password, 'GET')
export const approve = (password: string, id: string) => ask(password, 'PUT', id)
export const remove = (password: string, id: string) => ask(password, 'DELETE', id)
export const listMessages = (password: string): Promise<Message[]> => ask(password, 'GET', 'messages')
export const removeMessage = (password: string, id: string) => ask(password, 'DELETE', `messages/${id}`)
