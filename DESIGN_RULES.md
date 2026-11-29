# Design rules

This project uses deliberate, restrained interface design. These rules apply to every new component and every later visual change.

## Visual system

Use one accent colour, `#FF6B35`, against warm black and neutral white/grey values. Do not use purple, violet, indigo, mesh, or blue-to-purple gradients. Do not use gradient text. Use whitespace, a one-pixel border, or a quiet background step to separate content. Avoid decorative blur blobs and shadows. Reserve shadows for genuinely floating overlays only. Keep one consistent small radius for interactive controls.

## Typography and copy

Use one primary type family with a clear scale around 12, 14, 16, 20, 24, 32, and 48 pixels. Keep hero headlines between 40 and 56 pixels on desktop and 28 and 34 pixels on mobile. Use sentence case for headings and buttons. Write concrete copy with specific nouns and real numbers. Avoid hype language, unexplained claims, emoji, sparkle symbols, and em dashes.

## Layout

Prefer asymmetrical layouts with meaningful alignment over centered collections of cards. Keep content within a 1100 to 1280 pixel measure. Let content determine height. Use 4 pixel spacing increments. Not every section needs a card, icon, badge, pill, or decorative container.

## Motion and interaction

Do not use logo marquees, parallax, typewriter effects, idle looping motion, scroll-triggered fade-ins on every section, hover glow, hover lift, or scale above 1.02. Feedback should change a border or background colour in 120 to 160 milliseconds. Honour `prefers-reduced-motion` and keep keyboard focus visible.

## Accessibility and craft

Use semantic HTML, meaningful image alt text, real `:focus-visible` states, and at least 4.5:1 contrast for body text. Extract repeated patterns into components. Do not leave dead code, placeholder TODOs, or unused imports in delivered files.
