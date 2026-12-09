# Brand hero: provenance

The served hero is `gremlin-typing.svg`: the flat mint gremlin at a keyboard on the
`#1e1e2e` plate, 804 x 770, with one `<title>` element. `apps/web/src/components/home/work-index.tsx`
renders it as a plain `<img>` with explicit `width` and `height`, so there is no layout shift on decode.

| File | Bytes | sha256 |
| --- | --- | --- |
| `gremlin-typing.svg` | 77618 | `c2b03a98965eee0353cf47e8c0d1648e716847597cc38037d396822a4dc96760` |

The alt text is per locale in `apps/web/messages/*.json` (`renderAlt`).

## Share card

`gremlin-hero-804x770-dark.png` (the Blender plate, 39097 bytes,
`ab6423565c3628036de518fa397b9267b8c6c15073946ca29dbbcec3dd1a70a4`) is the input of
`scripts/make-share-card.py`. The site does not render it.

## Removed on 08/12/2026

`gremlin-hero-at-keyboard-804x770.avif`, `gremlin-hero-at-keyboard-804x770.webp`,
`gremlin-hero-at-keyboard-402x385.avif`, `gremlin-hero-at-keyboard-402x385.webp` and
`gremlin-typing-native.png` had no reference anywhere in the 510-file release source of tree
`9109a17caed28901bffe501bbeb26b00bb24ebee` and were still served from `public/`. The painted goblin
set was the hero before PR #236; the site has rendered `gremlin-typing.svg` since `f3f87f5`.
