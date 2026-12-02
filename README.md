# Cutest Kitten Picture Showdown

[![bounty](https://make.fun/badge/u-rainaaprilia-cutest-kitten-picture-showdown-f4a97115.svg)](https://make.fun/bounty/u-rainaaprilia-cutest-kitten-picture-showdown-f4a97115)

[![rank](https://make.fun/badge/u-rainaaprilia-cutest-kitten-picture-showdown-f4a97115/h05meigames/makefun-cutest-kitten-picture/rank.svg)](https://make.fun/bounty/u-rainaaprilia-cutest-kitten-picture-showdown-f4a97115)

[![reward](https://make.fun/badge/u-rainaaprilia-cutest-kitten-picture-showdown-f4a97115/h05meigames/makefun-cutest-kitten-picture/reward.svg)](https://make.fun/bounty/u-rainaaprilia-cutest-kitten-picture-showdown-f4a97115)

One AI-generated picture of a kitten, as endearing as I could make it: a
tiny cream-white kitten in a soft mustard-yellow knitted blanket, head
tilted to one side, one ear flopped sideways, a tiny happy open-mouth
smile with a hint of pink tongue, one front paw raised waving hello, big
round amber eyes.

Entry for the [Cutest Kitten Picture Showdown](https://make.fun/bounty/u-rainaaprilia-cutest-kitten-picture-showdown-f4a97115)
bounty on [make.fun](https://make.fun/r/0ene8b3q).

## The picture

![The entry: a tiny cream-white kitten waving from a knitted blanket](kitten.jpg)

The picture was generated with the media pipeline in the build session that
made this entry (an original generation, not a photo or a copy of anyone
else's image), then resized to 1024×1024 and saved as `kitten.jpg`
(213,679 bytes, SHA-256
`2e03200a2fecd6202e24a4bc1f3bcecd4e05b9fb8490ffc4518e9e12e4d8a0ca`).

The first draft had the kitten staring straight at the camera with a
neutral expression, both paws tucked together. It was revised in the same
session: the head now tilts to one side, one ear flops sideways, the mouth
opens into a tiny happy smile with a hint of tongue, and one paw raises in
a little wave — the same blanket, the same warm light, a much warmer mood.

## How it runs

`main.ts` (Node 22+, standard library only) copies the shipped `kitten.jpg`
to `/output/entry.png` — or `$MAKEFUN_OUTPUT_DIR`, or the directory given
as the first argument — then reads it back and verifies it is a whole JPEG
under the 1 MiB cap, byte-identical to the shipped file, before reporting
its size and SHA-256. No network, no randomness: every run writes
byte-identical output.

```sh
node main.ts
```
