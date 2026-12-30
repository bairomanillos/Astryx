import type { CSSProperties } from 'react'
import { Button } from '@astryxdesign/core/Button'
import { Heading } from '@astryxdesign/core/Heading'
import { MetadataList, MetadataListItem } from '@astryxdesign/core/MetadataList'
import { Stack } from '@astryxdesign/core/Stack'
import { Text } from '@astryxdesign/core/Text'
import { projects, type Piece, type Project } from '../content/works'
import { Comments } from './Comments'

type Props = { project: Project; piece: Piece }

export function ProjectPage({ project, piece }: Props) {
  const at = projects.indexOf(project)
  const next = projects[(at + 1) % projects.length]

  return (
    <main>
      <section className="wrap stage" aria-label={piece.title}>
        <figure className="stage-print crop" style={{ '--ratio': piece.width / piece.height } as CSSProperties}>
        {piece.video ? (
          <video
            key={piece.slug}
            className="media"
            src={piece.video}
            poster={piece.image}
            width={piece.width}
            height={piece.height}
            aria-label={piece.alt}
            controls
            playsInline
          />
        ) : (
          <img
            key={piece.slug}
            className="media"
            src={piece.image}
            alt={piece.alt}
            width={piece.width}
            height={piece.height}
          />
        )}
        </figure>
      </section>

      {project.pieces.length > 1 && (
        <nav className="wrap strip" aria-label={`Pieces in ${project.title}`}>
          {project.pieces.map((other) => (
            <a
              key={other.slug}
              className="strip-link"
              href={`#${other.slug}`}
              aria-current={other === piece ? 'true' : undefined}
              aria-label={other.title}
            >
              <img className="media selectable" src={other.image} alt="" />
            </a>
          ))}
        </nav>
      )}

      <section className="wrap work">
        <Stack gap={6}>
          <Heading level={1} type="display-2" className="page-head" textWrap="balance">
            {project.title}
          </Heading>
          <Text as="p">{project.description}</Text>
          <MetadataList>
            <MetadataListItem label="Showing">{piece.title}</MetadataListItem>
            {project.tools && (
              <MetadataListItem label="Made with">{project.tools.join(', ')}</MetadataListItem>
            )}
            {project.credits && (
              <MetadataListItem label="Credits">{project.credits.join(', ')}</MetadataListItem>
            )}
          </MetadataList>
          {projects.length > 1 && (
            <Stack align="start">
              <Button href={`#${next.pieces[0].slug}`} label={`Next project: ${next.title}`} />
            </Stack>
          )}
        </Stack>
        <Comments projectSlug={project.slug} />
      </section>
    </main>
  )
}
