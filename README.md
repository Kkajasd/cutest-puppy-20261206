# The Cutest Puppy — drawn entirely with code

An entry for [Draw the Cutest Puppy](https://make.fun/bounty/u-aff-the-assassin-draw-the-cutest-puppy-7b1e50d8): a program that draws one cute puppy image to `/output/entry.png`.

[![make.fun · u-aff-the-assassin-draw-the-cutest-puppy-7b1e50d8](https://make.fun/badge/u-aff-the-assassin-draw-the-cutest-puppy-7b1e50d8.svg)](https://make.fun/bounty/u-aff-the-assassin-draw-the-cutest-puppy-7b1e50d8?utm_source=github&utm_medium=readme&utm_campaign=u-aff-the-assassin-draw-the-cutest-puppy-7b1e50d8)
[![rank](https://make.fun/badge/u-aff-the-assassin-draw-the-cutest-puppy-7b1e50d8/Kkajasd/cutest-puppy-20261206/rank.svg)](https://make.fun/bounty/u-aff-the-assassin-draw-the-cutest-puppy-7b1e50d8/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-aff-the-assassin-draw-the-cutest-puppy-7b1e50d8)
[![reward](https://make.fun/badge/u-aff-the-assassin-draw-the-cutest-puppy-7b1e50d8/Kkajasd/cutest-puppy-20261206/reward.svg)](https://make.fun/bounty/u-aff-the-assassin-draw-the-cutest-puppy-7b1e50d8?utm_source=github&utm_medium=readme&utm_campaign=u-aff-the-assassin-draw-the-cutest-puppy-7b1e50d8)

## The puppy

A golden cartoon pup sitting front and centre: huge glossy eyes with
eyelashes, long floppy chocolate ears, a forehead tuft and a little red bow,
blush cheeks, a cream muzzle with a dark nose, a happy open mouth with its
pink tongue out, a red collar with a gold heart tag, front paws with pink
pads, and a wagging tail with a cream tip — all on a warm peach background
with faint polka dots, floating hearts and gold sparkles.

## Run

```sh
node main.ts
```

Writes `/output/entry.png` (1024×1024 PNG, well under 1 MiB). Pure Node
stdlib — a hand-rolled rasterizer (circles, ellipses, polygons, bezier
strokes, a parametric heart) rendered at 2× supersampling and
box-downsampled, plus a hand-rolled PNG encoder over `zlib`. No network,
no dependencies, no randomness: two runs write byte-identical PNGs.
