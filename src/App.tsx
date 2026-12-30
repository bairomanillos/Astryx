import { useEffect } from 'react'
import { Link } from '@astryxdesign/core/Link'
import { Stack } from '@astryxdesign/core/Stack'
import { Text } from '@astryxdesign/core/Text'
import { TopNav } from '@astryxdesign/core/TopNav'
import { Home } from './components/Home'
import { ModerationPage } from './components/ModerationPage'
import { ProjectPage } from './components/ProjectPage'
import { site } from './content/site'
import { pieces, projectOf } from './content/works'
import { useHash } from './lib/useHash'

export default function App() {
  const hash = useHash()
  const piece = pieces.find((p) => p.slug === hash)
  const project = piece && projectOf(piece)

  /* A project opens at its top and stays put while its pieces are switched;
     #gallery, #about and #contact scroll to their section, also from a project. */
  useEffect(() => {
    document.title = project ? `${project.title}, ${site.name}` : `${site.name}, ${site.headline.toLowerCase()}`
  }, [project])
  const projectSlug = project?.slug
  const sectionId = project ? '' : hash
  useEffect(() => {
    const section = projectSlug || !sectionId ? null : document.getElementById(sectionId)
    if (section) section.scrollIntoView()
    else window.scrollTo({ top: 0, behavior: 'instant' })
  }, [projectSlug, sectionId])

  return (
    <>
      <header className="wrap site-head">
        <TopNav
          style={{ paddingInline: 0 }}
          label="Main"
          heading={
            <Link href="#" color="primary" type="large" className="wordmark">
              {site.name}
            </Link>
          }
          endContent={
            <Stack direction="horizontal" gap={6}>
              <Link href="#gallery" color="primary">
                Gallery
              </Link>
              <Link href="#about" color="primary">
                About
              </Link>
              <Link href="#contact" color="primary">
                Contact
              </Link>
            </Stack>
          }
        />
      </header>
      {piece && project ? <ProjectPage key={project.slug} project={project} piece={piece} /> : hash === 'moderate' ? <ModerationPage /> : <Home />}
      <footer className="wrap">
        <Stack className="site-foot" direction="horizontal" justify="between" gap={4} wrap="wrap">
          <Text className="wordmark">{site.name}</Text>
          <Text color="secondary">Made with Claude and other AI tools</Text>
        </Stack>
      </footer>
    </>
  )
}
