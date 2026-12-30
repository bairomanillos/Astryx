import { useState } from 'react'
import { Elevator } from '@lucasmarkes/hairline/react'
import { Heading } from '@astryxdesign/core/Heading'
import { Stack } from '@astryxdesign/core/Stack'
import { Tab, TabList } from '@astryxdesign/core/TabList'
import { Text } from '@astryxdesign/core/Text'
import { site } from '../content/site'
import { pieces } from '../content/works'
import { toRows } from '../lib/rows'
import { LeadPiece } from './LeadPiece'
import { PieceTile } from './PieceTile'

export function Home() {
  const [kind, setKind] = useState('all')
  const [lead, ...others] = pieces
  const shown = kind === 'all' ? others : pieces.filter((piece) => piece.kind === kind)

  return (
    <main>
      <section className="wrap opening">
        <Stack gap={5}>
          <Heading level={1} type="display-1" weight="medium" className="page-head">
            {site.headline}
          </Heading>
          <Text as="p" className="opening-text">
            {site.intro}
          </Text>
        </Stack>
        <LeadPiece piece={lead} />
      </section>

      <section className="wrap block" id="gallery" aria-labelledby="gallery-title">
        <header className="wall-head">
          <Heading level={2} type="display-2" weight="medium" id="gallery-title">
            Gallery
          </Heading>
          <TabList value={kind} onChange={setKind} size="lg" aria-label="Show">
            <Tab value="all" label="All" />
            <Tab value="rendering" label="Renderings" />
            <Tab value="animation" label="Animations" />
          </TabList>
        </header>
        <section className="wall" aria-live="polite">
          {toRows(shown).map((row) => (
            <section className="wall-row" key={row.pieces[0].slug}>
              {row.pieces.map((piece) => (
                <PieceTile key={piece.slug} piece={piece} />
              ))}
              {row.rest > 0 && <span className="tile-rest" style={{ flexGrow: row.rest }} />}
            </section>
          ))}
        </section>
      </section>

      <section className="wrap block about" id="about" aria-labelledby="about-title">
        <Elevator className="figure" play aria-label="Line drawing of a building section with a lift moving between four floors" />
        <Stack gap={5}>
          <Heading level={2} type="display-2" weight="medium" id="about-title">
            {site.aboutTitle}
          </Heading>
          {site.about.map((paragraph) => (
            <Text as="p" key={paragraph}>
              {paragraph}
            </Text>
          ))}
        </Stack>
      </section>
    </main>
  )
}
