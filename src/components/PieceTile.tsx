import { useRef, useState, type CSSProperties } from 'react'
import { Heading } from '@astryxdesign/core/Heading'
import { Stack } from '@astryxdesign/core/Stack'
import { Text } from '@astryxdesign/core/Text'
import type { Piece } from '../content/works'

/* A piece in the gallery. Animations play while pointed at or focused. */
export function PieceTile({ piece }: { piece: Piece }) {
  const video = useRef<HTMLVideoElement>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const start = () => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    video.current?.play().catch(() => {})
  }
  const stop = () => {
    video.current?.pause()
  }

  return (
    <article className="tile" style={{ '--ratio': piece.width / piece.height } as CSSProperties}>
      <a
        className="tile-link"
        href={`#${piece.slug}`}
        onPointerEnter={start}
        onPointerLeave={stop}
        onFocus={start}
        onBlur={stop}
      >
        <figure className="tile-frame crop selectable">
          {piece.video ? (
            <video
              ref={video}
              className="media"
              src={piece.video}
              poster={piece.image}
              aria-label={piece.alt}
              preload="none"
              muted
              loop
              playsInline
              onPlay={() => setIsPlaying(true)}
              onPause={() => setIsPlaying(false)}
            />
          ) : (
            <img className="media" src={piece.image} alt={piece.alt} width={piece.width} height={piece.height} loading="lazy" />
          )}
          {piece.video && !isPlaying && (
            <figcaption className="tile-length">
              <Text type="supporting" color="primary">{`Animation, ${piece.seconds} s`}</Text>
            </figcaption>
          )}
        </figure>
        <Stack gap={1} className="tile-text">
          <Heading level={3}>{piece.title}</Heading>
          <Text color="secondary">{piece.description}</Text>
        </Stack>
      </a>
    </article>
  )
}
