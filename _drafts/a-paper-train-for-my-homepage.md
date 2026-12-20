---
layout: paper-post
title: Building a papercraft homepage in three.js
description: How the front page of this site is built, a paper bullet train running through a printed city, rendered in the browser with three.js.
---

The front page of this site is a navigable paper model. Each section is a station on a railway line. Scrolling, swiping or pressing an arrow key sends a bullet train to the next station, and the section's content appears on a paper sheet when it arrives.

## The model

Every object in the scene is a flat card with a small thickness, shaped only by cutting, folding and slotting. Buildings and train cars are folded boxes. The train's nose is the car's cross-section lofted down to a closed tip and cut into triangles, the way the nose of a paper model is assembled. Each card carries a printed illustration with a cut edge, which is what makes a rendered surface read as paper.

The city is postmodern in the foreground (pastel facades, oversized arches, columns and pediments) and turns into a glass skyline in the distance. The tops of the skyline follow the loudness contours of spoken words. Each station has its own district: a library with a facade of book spines, a data hall painted with a speech waveform, a school, and a print quarter. Between stations the line crosses a river, passes through a gateway building and runs past a stadium, an elevated metro, a harbour and the seafront.

Lighting is a single warm key light with a soft fill, and shadows take the colour of the ground rather than grey. A tilt-shift lens keeps the track in focus and blurs the foreground and background, as in a macro photograph of a scale model.

## Motion

Objects lie flat on the printed ground until the train approaches, then fold up along their creases. The train accelerates, cruises and brakes on a trapezoidal speed profile, and each leg takes about seven seconds. During the journey the camera rises and pulls back to show more of the city, then returns as the train slows for the next station.

The scene responds to the train. Signals clear as it departs, departure boards update on arrival, trees sway as it passes, and pigeons take off from the station squares. The lighting moves from morning at the first station to dusk at the last, and windows light up as it gets dark.

## Implementation

The scene runs in the browser with three.js and Shikhar's MIT-licensed [papercraft](https://github.com/xikhar/papercraft) kit, which provides the paper material, hinge animation, shadows and lens. To keep load times reasonable, the world is built along the line in order: the first view is built immediately and the rest is built in the background while a section is being read. The ground is printed in tiles so that no single texture exceeds the limits of a mobile GPU. The scene, its illustrations and the navigation logic are in `assets/papercraft/scene.js` in this site's repository.
