import { useEffect, useState, type FormEvent } from 'react'
import { Avatar } from '@astryxdesign/core/Avatar'
import { Button } from '@astryxdesign/core/Button'
import { FormLayout } from '@astryxdesign/core/FormLayout'
import { Heading } from '@astryxdesign/core/Heading'
import { Stack } from '@astryxdesign/core/Stack'
import { Text } from '@astryxdesign/core/Text'
import { TextArea } from '@astryxdesign/core/TextArea'
import { TextInput } from '@astryxdesign/core/TextInput'
import { Timestamp } from '@astryxdesign/core/Timestamp'
import { commentStore, TooFastError, type Comment } from '../lib/comments'
import { MAX_NAME, MAX_TEXT } from '../lib/limits'

export function Comments({ projectSlug }: { projectSlug: string }) {
  const [comments, setComments] = useState<Comment[]>([])
  const [name, setName] = useState('')
  const [text, setText] = useState('')
  const [hasTried, setHasTried] = useState(false)
  const [isSending, setIsSending] = useState(false)
  const [problem, setProblem] = useState('')
  const [website, setWebsite] = useState('')
  const [isWaiting, setIsWaiting] = useState(false)

  useEffect(() => {
    let isCurrent = true
    commentStore
      .list(projectSlug)
      .then((list) => isCurrent && setComments(list))
      .catch(() => isCurrent && setProblem('The comments could not be loaded. Reload the page to try again.'))
    return () => {
      isCurrent = false
    }
  }, [projectSlug])

  const isTooLong = text.trim().length > MAX_TEXT
  const isNameTooLong = name.trim().length > MAX_NAME
  const send = async (event: FormEvent) => {
    event.preventDefault()
    setHasTried(true)
    if (!name.trim() || !text.trim() || isTooLong || isNameTooLong) return
    setIsSending(true)
    setProblem('')
    setIsWaiting(false)
    try {
      const added = await commentStore.add(projectSlug, { name: name.trim(), text: text.trim(), website })
      if (added) setComments((list) => [...list, added])
      else setIsWaiting(true)
      setText('')
      setHasTried(false)
    } catch (error) {
      setProblem(
        error instanceof TooFastError
          ? 'You have sent several comments in a row. Wait a minute, then send this one.'
          : 'Your comment was not sent. Your text is still here, so you can try again.',
      )
    } finally {
      setIsSending(false)
    }
  }
  const remove = async (id: string) => {
    await commentStore.remove?.(projectSlug, id)
    setComments((list) => list.filter((c) => c.id !== id))
  }

  const nameError = isNameTooLong
    ? `Shorten this to ${MAX_NAME} characters`
    : hasTried && !name.trim()
      ? 'Enter a name'
      : undefined
  const textError = isTooLong
    ? `Shorten this to ${MAX_TEXT} characters`
    : hasTried && !text.trim()
      ? 'Write a comment first'
      : undefined

  return (
    <Stack as="section" gap={6} aria-labelledby="comments-title">
      <Heading level={2} id="comments-title">
        {comments.length === 0 ? 'Comments' : `Comments (${comments.length})`}
      </Heading>

      {comments.length === 0 ? (
        <Text color="secondary">No comments yet. Yours can be the first.</Text>
      ) : (
        <ul className="comment-list">
          {comments.map((comment) => (
            <li key={comment.id}>
              <Stack direction="horizontal" gap={3}>
                <Avatar name={comment.name} />
                <Stack gap={1}>
                  <Stack direction="horizontal" gap={2} align="center" wrap="wrap">
                    <Text weight="semibold">{comment.name}</Text>
                    <Text type="supporting" color="secondary">
                      <Timestamp value={comment.createdAt} />
                    </Text>
                  </Stack>
                  <Text as="p" className="comment-text">
                    {comment.text}
                  </Text>
                  {commentStore.remove && (
                    <Stack align="start">
                      <Button size="sm" variant="ghost" label="Remove" onClick={() => remove(comment.id)} />
                    </Stack>
                  )}
                </Stack>
              </Stack>
            </li>
          ))}
        </ul>
      )}

      <form onSubmit={send} noValidate>
        <FormLayout>
          <TextInput
            label="Name"
            value={name}
            onChange={setName}
            autoComplete="name"
            size="lg"
            status={nameError ? { type: 'error', message: nameError } : undefined}
          />
          <TextArea
            label="Comment"
            value={text}
            onChange={setText}
            rows={4}
            size="lg"
            status={textError ? { type: 'error', message: textError } : undefined}
          />
          <Stack gap={3} align="start">
            <Button type="submit" variant="primary" size="lg" label="Post comment" isLoading={isSending} />
            {problem && (
              <Text role="alert" color="primary">
                {problem}
              </Text>
            )}
            {isWaiting && <Text role="status">Thank you. Your comment will show here once it is approved.</Text>}
            <Text type="supporting" color="secondary">
              {commentStore.isShared
                ? 'Your name and comment will be public once approved.'
                : 'Preview: comments are saved only in your own browser for now.'}
            </Text>
          </Stack>
        </FormLayout>
        <input
          className="trap"
          name="website"
          value={website}
          onChange={(event) => setWebsite(event.target.value)}
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
        />
      </form>
    </Stack>
  )
}
