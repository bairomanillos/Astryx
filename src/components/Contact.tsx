import { useState, type FormEvent } from 'react'
import { Button } from '@astryxdesign/core/Button'
import { FormLayout } from '@astryxdesign/core/FormLayout'
import { Heading } from '@astryxdesign/core/Heading'
import { Stack } from '@astryxdesign/core/Stack'
import { Text } from '@astryxdesign/core/Text'
import { TextArea } from '@astryxdesign/core/TextArea'
import { TextInput } from '@astryxdesign/core/TextInput'
import { site } from '../content/site'
import { TooFastError } from '../lib/comments'
import { isEmail, MAX_MESSAGE, MAX_NAME } from '../lib/limits'
import { canSendMessages, sendMessage } from '../lib/messages'

const asError = (message: string | false) => (message ? { type: 'error' as const, message } : undefined)

export function Contact() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [text, setText] = useState('')
  const [website, setWebsite] = useState('')
  const [hasTried, setHasTried] = useState(false)
  const [isSending, setIsSending] = useState(false)
  const [isSent, setIsSent] = useState(false)
  const [problem, setProblem] = useState('')

  const nameError =
    name.trim().length > MAX_NAME ? `Shorten this to ${MAX_NAME} characters` : hasTried && !name.trim() && 'Enter your name'
  const emailError = hasTried && !isEmail(email.trim()) && 'Enter an email address, like name@example.com'
  const textError =
    text.trim().length > MAX_MESSAGE
      ? `Shorten this to ${MAX_MESSAGE} characters`
      : hasTried && !text.trim() && 'Write a message first'

  const send = async (event: FormEvent) => {
    event.preventDefault()
    setHasTried(true)
    setProblem('')
    setIsSent(false)
    if (!name.trim() || !text.trim() || !isEmail(email.trim()) || nameError || textError) return
    if (!canSendMessages) {
      setProblem('This is a preview, so your message was not sent.')
      return
    }
    setIsSending(true)
    try {
      await sendMessage({ name: name.trim(), email: email.trim(), text: text.trim(), website })
      setIsSent(true)
      setText('')
      setHasTried(false)
    } catch (error) {
      setProblem(
        error instanceof TooFastError
          ? 'You have sent several messages in a row. Wait a minute, then send this one.'
          : 'Your message was not sent. Your text is still here, so you can try again.',
      )
    } finally {
      setIsSending(false)
    }
  }

  return (
    <section className="wrap block contact" id="contact" aria-labelledby="contact-title">
      <Stack gap={5}>
        <Heading level={2} type="display-2" weight="medium" id="contact-title">
          {site.contactTitle}
        </Heading>
        <Text as="p">{site.contact}</Text>
      </Stack>
      <form onSubmit={send} noValidate>
        <FormLayout>
          <TextInput label="Name" value={name} onChange={setName} autoComplete="name" size="lg" status={asError(nameError)} />
          <TextInput
            label="Email"
            type="email"
            value={email}
            onChange={setEmail}
            autoComplete="email"
            size="lg"
            status={asError(emailError)}
          />
          <TextArea label="Message" value={text} onChange={setText} rows={6} size="lg" status={asError(textError)} />
          <Stack gap={3} align="start">
            <Button type="submit" variant="primary" size="lg" label="Send message" isLoading={isSending} />
            {problem && (
              <Text role="alert" color="primary">
                {problem}
              </Text>
            )}
            {isSent && <Text role="status">Thank you. Your message was sent.</Text>}
            <Text type="supporting" color="secondary">
              Your message and email address are private and will not show on this site.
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
    </section>
  )
}
