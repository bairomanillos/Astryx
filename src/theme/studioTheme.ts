import { defineTheme } from '@astryxdesign/core/theme'
import { neutralTheme } from '@astryxdesign/theme-neutral'

/*
 * The site's look: Hallmark's Studio, a design studio's proof sheet. Cool
 * white paper, blue-black ink, crop marks, and one cadmium orange that fills
 * the main button and draws the thin construction lines. Light only.
 * Values from .claude/skills/hallmark/references/themes/studio.md.
 * After editing, run: npm run theme
 */
const paper = 'oklch(97.2% 0.006 215)'
const paper2 = 'oklch(94% 0.009 215)'
const paperHigh = 'oklch(99% 0.004 215)'
const ink = 'oklch(16% 0.032 250)'
const ink2 = 'oklch(34% 0.022 245)'
const muted = 'oklch(49% 0.018 240)'
const rule = 'oklch(84% 0.010 225)'
const orange = 'oklch(68% 0.172 50)'

const hedvig = '"Hedvig Letters Serif", ui-serif, Georgia, serif'

/* A printed control: an ink border with a second rule inside it. */
const printed = (fill: string) => ({
  border: `1px solid ${ink}`,
  boxShadow: `inset 0 0 0 2px ${fill}, inset 0 0 0 3px color-mix(in oklab, ${ink} 72%, transparent)`,
})

export const studioTheme = defineTheme({
  name: 'studio',
  extends: neutralTheme,
  tokens: {
    '--font-family-heading': hedvig,
    '--font-family-body': '"Geist Variable", ui-sans-serif, system-ui, sans-serif',
    '--color-background-body': paper,
    '--color-background-surface': paperHigh,
    '--color-background-card': paperHigh,
    '--color-background-muted': paper2,
    '--color-text-primary': ink,
    '--color-text-secondary': ink2,
    '--color-text-accent': ink,
    '--color-text-error': 'oklch(45% 0.17 25)',
    '--color-error-muted': 'oklch(93% 0.03 25)',
    '--color-border': rule,
    '--color-border-emphasized': ink,
    '--color-border-control': muted,
    '--color-accent': orange,
    '--color-on-accent': ink,
    '--radius-inner': '2px',
    '--radius-element': '3px',
    '--radius-container': '3px',
    '--size-element-lg': '3rem',
    '--text-body-size': '1rem',
    '--text-body-leading': '1.55',
    '--text-supporting-size': '0.875rem',
    '--text-heading-1-weight': '400',
    '--text-heading-2-weight': '400',
    '--text-heading-2-size': '1.75rem',
    '--text-heading-2-leading': '1.1',
    '--text-heading-3-weight': '400',
    '--text-heading-3-size': '1.5rem',
    '--text-heading-3-leading': '1.15',
    /* The headline's guides in gallery.css count on this leading. */
    '--text-display-1-leading': '1.3',
    '--text-display-1-weight': '400',
    '--text-display-1-size': 'clamp(2.25rem, 0.5rem + 4.7vw, 5rem)',
    '--text-display-2-leading': '1.04',
    '--text-display-2-weight': '400',
    '--text-display-2-size': 'clamp(2.25rem, 1.5rem + 2vw, 3.5rem)',
  },
  components: {
    button: {
      base: { borderRadius: '2px', fontWeight: '500', '--button-focus-offset': '3px' },
      'variant:primary': printed(orange),
      'variant:secondary': { ...printed(paper), backgroundColor: paper },
    },
    link: { base: { textDecorationColor: orange, '--link-hover-color': ink }, 'color:accent': { fontWeight: '500' } },
  },
})

