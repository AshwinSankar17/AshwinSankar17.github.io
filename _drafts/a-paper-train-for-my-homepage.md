---
layout: paper-post
title: A paper train for my homepage
description: How the ride on the front page is built, from printed cardstock in three.js to hills cut from spoken words.
---

The front page of this site is a small paper model of south Chennai. A train waits at the first station, and every scroll, swipe or arrow key sends it on to the next one, where a sheet of paper with the next part of the site slides up.

The line runs past the places I actually pass: the IIT Madras campus with its deer, the Buckingham Canal, a library, the glass towers of the IT corridor, a data centre, a school, apartment blocks on stilts with water tanks on their roofs, the Pallikaranai marsh and a telecom tower at the end of the line.

## Everything is card

Every piece in the scene is a flat sheet with a little thickness, shaped only by cutting, folding and slotting. Trees are two printed cards slotted together. Buildings and coaches are folded boxes. Each piece carries a printed illustration with a thin dark cut edge and a pale highlight on the side that faces the light, because that edge is what makes a rendered card read as paper.

The light is a single warm key from the left with a soft frontal fill, and the shadows take the colour of the ground instead of grey. A tilt-shift lens keeps the railway sharp and blurs what is near and far, the way a macro photo of a real model looks.

## The landscape speaks

The hills are cut to the loudness of spoken words: each one is a row of syllables rising and falling, and its waveform is printed along its foot. Each coach carries the letter "a" in a different Indian script: Tamil, Hindi, Telugu, Kannada, Malayalam, Bengali, Gujarati, Punjabi and Odia.

## Motion

Pieces lie flat on the printed ground until the train brings them into view, then fold up on their creases with a small overshoot and a quiver. The train pulls away, cruises and brakes on a trapezoid speed profile, and the camera follows a beat behind, so you see it leave and arrive. Each leg takes about seven seconds. When it stops, the station board nods once, and the stop's sheet slides up.

## How it is built

It runs in the browser with three.js and the MIT-licensed [papercraft](https://github.com/xikhar/papercraft) kit, which supplies the paper material, the hinges and springs, the soft shadows and the lens. The scene itself, every print and the ride logic are in `assets/papercraft/scene.js` in this site's repository.
