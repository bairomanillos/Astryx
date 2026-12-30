import { defineTheme } from '@astryxdesign/core/theme'
import { neutralTheme } from '@astryxdesign/theme-neutral'

/*
 * The site's look: the flat grey of a 3D viewport, so the works carry the
 * colour, with the orange of a selected object as the only accent.
 * After editing, run: npm run theme
 */
export const viewportTheme = defineTheme({
  name: 'viewport',
  extends: neutralTheme,
  tokens: {
    '--font-family-heading': '"Familjen Grotesk Variable", Figtree, sans-serif',
    '--color-background-body': ['#e4e6e6', '#202324'],
    '--color-background-surface': ['#f3f4f4', '#2a2e2f'],
    '--color-background-card': ['#f3f4f4', '#2a2e2f'],
    '--color-background-muted': ['#d6d9d9', '#33383a'],
    '--color-text-primary': ['#16191a', '#eef0f0'],
    '--color-text-secondary': ['#4c5355', '#abb2b4'],
    '--color-accent': ['#b23c08', '#ff9350'],
    '--color-on-accent': ['#ffffff', '#1c1006'],
    '--color-text-accent': ['#9c3406', '#ff9a5c'],
    '--text-body-size': '1rem',
    '--text-supporting-size': '0.875rem',
    '--text-display-1-leading': '1',
    '--text-display-1-weight': '500',
    '--text-display-2-leading': '1.08',
    '--text-display-2-weight': '500',
    '--text-display-1-size': 'clamp(2.5rem, 1.5rem + 2.6vw, 4.25rem)',
    '--text-display-2-size': 'clamp(2rem, 1.5rem + 2vw, 3.25rem)',
  },
})
