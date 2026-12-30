/* Shared by the forms and the server. */
export const MAX_NAME = 80
export const MAX_TEXT = 1000
export const MAX_EMAIL = 254
export const MAX_MESSAGE = 4000

/* Only catches typing mistakes. Leaves out characters that have a meaning in a mailto link. */
export const isEmail = (value: string) =>
  value.length <= MAX_EMAIL && /^[^\s@?&#%<>",;:]+@[^\s@?&#%<>",;:]+\.[^\s@?&#%<>",;:]+$/.test(value)
