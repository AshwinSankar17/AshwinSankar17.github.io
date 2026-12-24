---
layout: paper-post
title: What 1,900 listeners told us about text-to-speech in Indian languages
description: A large pairwise listening study of seven TTS systems in ten Indian languages, what drives listener preference, and how many raters an evaluation really needs.
paper: https://arxiv.org/abs/2604.21481
---

Text-to-speech for Indian languages is moving quickly. Commercial APIs now advertise Hindi, Tamil and Bengali voices, and open models cover more languages every few months. What has not kept pace is evaluation. Most comparisons still rest on a few dozen sentences, a handful of raters and a single Mean Opinion Score, which tells you little about which system people actually prefer, or why.

In *Preferences of a Voice-First Nation*, to appear at Interspeech 2026, we ran a controlled listening study at a scale that lets those questions be answered: seven TTS systems, ten Indian languages, more than 120,000 pairwise comparisons and 1,915 native listeners.

## Why pairwise, and why it is not enough on its own

Absolute ratings such as MOS ask a listener to place a clip on a five-point scale. Every listener calibrates that scale differently, and the differences between strong systems collapse into a narrow band near the top. Pairwise preference avoids the calibration problem: the listener only has to say which of two clips is better.

Overall preference alone, however, does not tell you *why* one system wins. A clip can lose because it mispronounced a word, because it sounded flat, or because it inserted a sound that was not in the text. To make the results diagnostic, we split every judgement into two phases. In the first, the listener gave an overall verdict: system A, system B, both good or both bad. That answer was locked before the second phase, in which the listener rated the same pair on six perceptual axes:

- **Intelligibility**: clear and correct pronunciation, including code-mixed words
- **Expressiveness**: appropriate prosody, intonation and emotional delivery
- **Voice quality**: naturalness, timbre and the absence of artefacts
- **Liveliness**: energy and pacing
- **Hallucinations**: fidelity to the text, with skipped words or invented sounds penalised
- **Noise**: hiss, clicks, static and other background artefacts

## Sentences that look like real use

A benchmark is only as useful as its sentences. We assembled 5,357 sentences across 16 domains in Bengali, Gujarati, Hindi, Kannada, Malayalam, Marathi, Odia, Tamil, Telugu and Urdu, and native language experts accepted, corrected or discarded each one. The set deliberately includes the inputs that break TTS systems in deployment:

- **Code-mixed text** with English insertions, transliteration and mixed scripts (4,164 sentences)
- **Symbolic text** with raw numerals, formulas and operators that the system must verbalise itself (1,752 sentences)
- **Normalised text**, in which numbers and acronyms are already written out, as a control
- **Stress tests** such as tongue twisters, extreme repetition and dense STEM content

Every system received identical text with default voices, no style prompts and non-streaming generation, and comparisons were always between voices of the same gender.

## The leaderboard

We fitted a Bradley–Terry model to the pairwise outcomes and mapped it to an Elo-style scale, with 95% confidence intervals from 500 bootstrap resamples. A system counts as strictly better than another only when its interval lies entirely above the other's.

<figure class="pfig" data-kind="bars" markdown="0"><script type="application/json">{"title": "How often each system won its comparisons", "sub": "Share of pairwise comparisons won, across all ten languages; ordered by Bradley–Terry score", "format": "pct", "max": 100, "ticks": [0, 25, 50, 75, 100], "labelHead": "System", "valueHead": "Win rate", "extraHead": "Score (± 95% CI)", "alt": "Bar chart of win rates: Gemini 2.5 Pro TTS 70%, ElevenLabs v3 57%, Sonic 3 56%, Bulbul v3 beta 52%, Speech 2.8 HD 47%, GPT-4o mini TTS 40%, Indic F5 19%.", "source": "Source: Preferences of a Voice-First Nation, Table 2. Scores are on an Elo-style scale with 95% bootstrap intervals.", "rows": [{"label": "Gemini 2.5 Pro TTS", "value": 70, "extra": "1128.5 ± 3", "mark": true}, {"label": "ElevenLabs v3", "value": 57, "extra": "1056.3 ± 2"}, {"label": "Sonic 3", "value": 56, "extra": "1050.8 ± 3"}, {"label": "Bulbul v3 (beta)", "value": 52, "extra": "1021.9 ± 3"}, {"label": "Speech 2.8 HD", "value": 47, "extra": "993.9 ± 6"}, {"label": "GPT-4o mini TTS", "value": 40, "extra": "942.8 ± 4"}, {"label": "Indic F5", "value": 19, "extra": "805.8 ± 3", "mark": true}]}</script></figure>

Gemini 2.5 Pro TTS ranked first in nine of the ten languages and led in almost every domain; in Marathi it was close to parity with ElevenLabs v3. ElevenLabs v3 and Sonic 3 were statistically indistinguishable. Not every system supports every language, so the number of comparisons differs: Speech 2.8 HD, for example, was evaluated in only two languages.

The ranking was stable across input types. Moving from normalised to symbolic or code-mixed text shifted scores only modestly, although Bulbul v3 did relatively better on symbolic input than on normalised text.

## What actually drives preference

The six perceptual ratings let us ask which qualities decide the overall verdict. We trained a gradient-boosted classifier to predict a listener's overall preference from their per-axis judgements, and tested it on five languages it had never seen: Bengali, Kannada, Malayalam, Marathi and Urdu. It predicted the overall choice with 86.1% accuracy, between 83.6% and 91.0% depending on the language. The six axes, in other words, capture most of what listeners are reacting to.

SHAP analysis of that classifier shows that **expressiveness and intelligibility** are the strongest predictors of preference, followed by liveliness and voice quality. Hallucinations and noise matter less, but not because listeners tolerate them: most systems already rarely hallucinate or add noise, so these axes no longer separate one system from another.

This matches the per-axis picture. ElevenLabs v3, Sonic 3 and Bulbul v3 are strong on intelligibility and robustness but weaker on expressiveness and liveliness. The best system in our study was consistently strong on every axis. For anyone building Indian-language TTS, the implication is clear: once a system is intelligible and clean, prosody is where listener preference is won.

## How many listeners does an evaluation need?

Large studies are expensive, so we also measured how quickly the leaderboard stabilises. Treating a Spearman correlation of at least 0.95 with the full leaderboard as the target, stable rankings emerged with roughly 100 to 200 raters, depending on how many systems are compared, and with about 1,000 sentences for five to seven systems (about 500 for three). Rankings stabilise well before the scores themselves are precise, so an evaluation that only needs an ordering can be considerably cheaper than one that needs tight margins.

## Limitations

All systems were evaluated with default voices and no style conditioning, so the results describe out-of-the-box behaviour rather than each system's best configuration. Streaming generation was not tested. The preference classifier was validated on five held-out languages, and its attributions are limited where most systems already perform near the ceiling.

## Resources

- Paper: [arXiv 2604.21481](https://arxiv.org/abs/2604.21481)
- Benchmark sentences and preference data: [SpeechArenaBench on Hugging Face](https://huggingface.co/datasets/ai4bharat/SpeechArenaBench/)

This work was a collaboration between AI4Bharat and IIT Madras, led by Srija Anand with Mitesh M. Khapra.
