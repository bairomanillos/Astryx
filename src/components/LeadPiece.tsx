import { useEffect, useRef, useState } from 'react'
import { Button } from '@astryxdesign/core/Button'
import type { Piece } from '../content/works'

const prefersStill = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/* The large piece at the top of the home page. */
export function LeadPiece({ piece }: { piece: Piece }) {
  const video = useRef<HTMLVideoElement>(null)
  const [isPlaying, setIsPlaying] = useState(false)

  useEffect(() => {
    if (!prefersStill()) video.current?.play().catch(() => {})
  }, [])

  const toggle = () => {
    const clip = video.current
    if (!clip) return
    if (clip.paused) clip.play().catch(() => {})
    else clip.pause()
  }

  return (
    <section className="lead-frame" aria-label={`Featured: ${piece.title}`}>
      <a className="lead-link" href={`#${piece.slug}`} aria-label={`Open ${piece.title}`}>
        {piece.video ? (
          <video
            ref={video}
            className="media selectable"
            src={piece.video}
            poster={piece.image}
            onLoadedMetadata={(event) => {
              /* Carry on from the still, so the film doesn't open on an empty site. */
              event.currentTarget.currentTime = piece.imageAt ?? 0
            }}
            muted
            loop
            playsInline
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
          />
        ) : (
          <img className="media selectable" src={piece.image} alt={piece.alt} />
        )}
      </a>
      {piece.video && (
        <span className="lead-toggle">
          <Button label={isPlaying ? 'Pause' : 'Play'} onClick={toggle} />
        </span>
      )}
    </section>
  )
}
