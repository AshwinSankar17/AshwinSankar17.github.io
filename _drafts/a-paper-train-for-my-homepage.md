---
layout: paper-post
title: A paper train for my homepage
description: How the ride on the front page is built, from printed cardstock in three.js to a skyline cut from spoken words.
---

The front page of this site is a small paper city. A bullet train waits at Central, and every scroll, swipe or arrow key sends it on to the next station, where a sheet of paper with the next part of the site slides up.

Up close the city is postmodern: pastel fronts, giant arches, oversized columns, broken pediments and stripes, which suit paper because they are flat, painted facades. Further back it turns into a glass skyline. Each stop has its own district: a library whose front is shelves of book spines, a data hall with a waveform painted along it, a school with a round window, a print quarter with billboards. Between them the line crosses a river, runs through a gateway building, passes a stadium, a metro on its viaduct, a harbour with cranes and the seafront.

## Everything is card

Every piece in the scene is a flat sheet with a little thickness, shaped only by cutting, folding and slotting. Street trees are single cards, palms two slotted together. Buildings and train cars are folded boxes, and the train's nose is its cross-section lofted down to a closed tip, folded from triangles the way a paper model's nose is. Each piece carries a printed illustration with a thin dark cut edge and a pale highlight on the side that faces the light, because that edge is what makes a rendered card read as paper.

The light is a single warm key from the left with a soft frontal fill, and the shadows take the colour of the ground instead of grey. A tilt-shift lens keeps the railway sharp and blurs what is near and far, the way a macro photo of a real model looks.

## The city speaks

The tops of the glass towers trace the loudness of spoken words: each cluster is a word, its syllables rising and falling. Each car of the train carries the letter "a" in two Indian scripts: Tamil, Hindi, Telugu, Kannada, Malayalam, Bengali, Gujarati, Punjabi and Odia.

## Motion

Pieces lie flat on the printed ground until the train brings them into view, then fold up on their creases with a small overshoot and a quiver. The train pulls away, cruises and brakes on a trapezoid speed profile, and the camera follows a beat behind, so you see it leave and arrive. Each leg takes about seven seconds. When it stops, the station board nods once, the departures board flips to the next stop, and the stop's sheet slides up.

The city answers the train. Signals clear as it pulls out, street trees toss in its wake, pigeons take off from the station squares, and a metro runs back and forth on its viaduct. The light moves from morning at the first stop to dusk at the last, and the windows light up as it gets dark.

## How it is built

It runs in the browser with three.js and the MIT-licensed [papercraft](https://github.com/xikhar/papercraft) kit, which supplies the paper material, the hinges and springs, the soft shadows and the lens. The scene itself, every print and the ride logic are in `assets/papercraft/scene.js` in this site's repository.
