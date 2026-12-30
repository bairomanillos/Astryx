import { TooFastError } from './comments'

export type NewMessage = {
  name: string
  email: string
  text: string
  /* Hidden from people; only programs fill it in. */
  website: string
}

/* `npm run build:preview` has no server to send to. */
export const canSendMessages = import.meta.env.MODE !== 'preview'

export async function sendMessage(message: NewMessage) {
  const answer = await fetch('/api/messages', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(message),
  })
  if (answer.status === 429) throw new TooFastError()
  if (!answer.ok) throw new Error(`Messages answered ${answer.status}`)
}
