import { useState, type FormEvent } from 'react'
import { Button } from '@astryxdesign/core/Button'
import { Heading } from '@astryxdesign/core/Heading'
import { Stack } from '@astryxdesign/core/Stack'
import { Text } from '@astryxdesign/core/Text'
import { TextInput } from '@astryxdesign/core/TextInput'
import { Timestamp } from '@astryxdesign/core/Timestamp'
import { projects } from '../content/works'
import { approve, listAll, ModerationError, remove, type ModeratedComment } from '../lib/moderation'

const explain = (error: unknown) => {
  const status = error instanceof ModerationError ? error.status : 0
  if (status === 401) return 'That password is not right.'
  if (status === 429) return 'Too many tries. Wait a minute, then try again.'
  if (status === 503) return 'No password is set yet. Add MODERATION_KEY as a secret in Cloudflare.'
  return 'The comments could not be reached. Try again.'
}

/* The owner's page, at #moderate. Nothing is listed without the password. */
export function ModerationPage() {
  const [password, setPassword] = useState('')
  const [comments, setComments] = useState<ModeratedComment[] | null>(null)
  const [problem, setProblem] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const load = async (event?: FormEvent) => {
    event?.preventDefault()
    setIsLoading(true)
    setProblem('')
    try {
      setComments(await listAll(password))
    } catch (error) {
      setProblem(explain(error))
    } finally {
      setIsLoading(false)
    }
  }
  const act = async (action: typeof approve, id: string) => {
    setProblem('')
    try {
      await action(password, id)
      setComments(await listAll(password))
    } catch (error) {
      setProblem(explain(error))
    }
  }

  const group = (title: string, empty: string, list: ModeratedComment[]) => (
    <Stack as="section" gap={5}>
      <Heading level={2}>{title}</Heading>
      {list.length === 0 && <Text color="secondary">{empty}</Text>}
      <ul className="comment-list">
        {list.map((comment) => (
          <li key={comment.id}>
            <Stack gap={2}>
              <Stack direction="horizontal" gap={2} align="center" wrap="wrap">
                <Text weight="semibold">{comment.name}</Text>
                <Text type="supporting" color="secondary">
                  {`on ${projects.find((p) => p.slug === comment.project)?.title ?? comment.project}`}
                </Text>
                <Text type="supporting" color="secondary">
                  <Timestamp value={comment.createdAt} />
                </Text>
              </Stack>
              <Text as="p" className="comment-text">
                {comment.text}
              </Text>
              <Stack direction="horizontal" gap={2}>
                {!comment.isApproved && (
                  <Button label="Approve" variant="primary" onClick={() => act(approve, comment.id)} />
                )}
                <Button label="Delete" onClick={() => act(remove, comment.id)} />
              </Stack>
            </Stack>
          </li>
        ))}
      </ul>
    </Stack>
  )

  return (
    <main className="wrap moderation">
      <Stack gap={8}>
        <Heading level={1} type="display-2" weight="medium">
          Approve comments
        </Heading>
        {problem && <Text role="alert">{problem}</Text>}
        {comments === null ? (
          <form onSubmit={load}>
            <Stack gap={4} align="start">
              <TextInput
                label="Password"
                type="password"
                value={password}
                onChange={setPassword}
                autoComplete="current-password"
                size="lg"
                width="100%"
              />
              <Button type="submit" variant="primary" size="lg" label="Open" isLoading={isLoading} />
            </Stack>
          </form>
        ) : (
          <>
            {group('Waiting', 'Nothing is waiting for you.', comments.filter((c) => !c.isApproved))}
            {group('On the site', 'No comments are showing yet.', comments.filter((c) => c.isApproved))}
          </>
        )}
      </Stack>
    </main>
  )
}
