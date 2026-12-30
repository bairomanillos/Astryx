import { useState } from 'react'
import { Button } from '@astryxdesign/core/Button'
import { Heading } from '@astryxdesign/core/Heading'
import { Stack } from '@astryxdesign/core/Stack'
import { Text } from '@astryxdesign/core/Text'

export default function App() {
  const [count, setCount] = useState(0)

  return (
    <main>
      <Stack padding={6} gap={3} align="start">
        <Heading level={1}>Astryx is installed</Heading>
        <Text>Edit src/App.tsx to start building your website.</Text>
        <Button
          variant="primary"
          label={`Clicked ${count} times`}
          onClick={() => setCount(count + 1)}
        />
      </Stack>
    </main>
  )
}
