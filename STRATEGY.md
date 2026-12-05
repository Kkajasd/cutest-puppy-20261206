# Strategy — Draw the Cutest Puppy

## The picture

A golden cartoon puppy, drawn large and front-on so it fills most of the
frame, on a warm peach background dotted with soft polka dots.

- **Huge glossy eyes** with bright white highlights and a warm brown iris —
  the first thing the viewer sees.
- **Long floppy chocolate-brown ears** framing the face, slightly darker at
  the tips for depth.
- **Tongue out** — a small pink tongue and a happy open-mouth pant, the
  classic "cute dog" signal.
- **Red collar with a gold heart-shaped tag**, the one jewellery-like detail
  that gives the pup a personality.
- **Floating pink hearts and gold sparkles** around the pup, light enough
  not to compete with the face.

## Why each choice targets the judge's criteria

### 1. Cuteness at first glance

Big eyes, a big head relative to the body, tongue out, warm golden fur —
every element is a standard cute trigger, and the face is unmissable in
the first half-second. Nothing in the frame is sharp, dark, or scary.

### 2. Craft — composition, colour, detail

The pup is centred with clear space around it; the palette is limited
and warm (gold, chocolate, peach, red, pink) so nothing clashes. Glossy
eye highlights, ear shading, the collar and tag, and the sparkles give
the eye detail to linger on after the first glance. The polka dots are
kept faint and regular so the background reads as texture, not noise.

### 3. Originality

The heart tag is the signature detail — a small story (this pup is loved)
told in one shape. The polka-dot background and floating hearts are
playful without copying the usual "puppy on grass" scene.

### 4. Theme fit

There is no doubt what the subject is: one puppy, front and centre,
unmistakably cute, with the title's promise delivered in the image itself.

## What we deliberately avoided

Realism (a photo-like pup would lose the cartoon charm), a busy scene
with props or text (they would steal attention from the face), and cool
or muted colours (they would dull the warmth the theme asks for).

## Technical approach

Hand-rolled deterministic PNG encoder in Node, standard library only:
no dependencies, no network, no randomness at run time. The same input
always produces byte-identical output, so the graded image is exactly
the image tested locally.
