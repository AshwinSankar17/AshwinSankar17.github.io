---
layout: paper-post
title: Fixing out-of-vocabulary words in Indian TTS with two days of recording
description: Why Indian TTS systems mispronounce unfamiliar words, a benchmark that measures it, and a cheap data strategy that cuts the errors by up to 41%.
paper: https://arxiv.org/abs/2407.13435
---

A TTS system deployed in India meets words it has never seen in training almost immediately. A weather bulletin for farmers names a new government scheme. An accessibility tool reads out a brand name, an abbreviation or an English word inside a Hindi sentence. Public Hindi and Tamil TTS datasets contain only 10 to 20 hours of speech each, so their vocabulary is small and out-of-vocabulary (OOV) words are unavoidable.

In this Interspeech 2024 paper, led by Srija Anand, we measured how badly current systems handle such words and found a cheap way to fix it.

## Measuring the problem: IndicOOV

We first built IndicOOV, a benchmark of OOV words for Hindi and Tamil. Rather than taking rare words at random, we looked for words containing character bigrams that are common in real text but missing from the IndicTTS training data, drawing on Sangraha, the Bharat Parallel Corpus and IndicVoices transcripts. A language expert sorted more than 1,000 candidates into categories that reflect real deployments:

- Abbreviations
- Brands and products
- Code-mixed words
- Company names and government schemes (education and healthcare terms for Tamil)
- Proper nouns
- Navigation

Each category pairs 50 OOV words with 50 in-vocabulary words, so the gap between them can be measured directly. The gap is large. A Hindi FastPitch model trained on IndicTTS mispronounced about 24% of OOV words, twice its 12% error rate on in-vocabulary words.

## A cheap fix

The obvious remedy, recording more data with the original voice artist, is expensive and often impossible: the IndicTTS speakers are anonymised. Our question was whether a much cheaper source of speech could teach a model the missing sounds without changing its voice.

We recruited volunteers instead of professional artists, recorded them in acoustic pods instead of a studio, and gave them deliberately unnatural scripts: lists of five comma-separated OOV words, chosen greedily to cover as many missing bigrams as possible, with each bigram capped at six occurrences. Six volunteers, two men and one woman per language, recorded about 2,000 words per language: 48 minutes of Hindi and 64 minutes of Tamil. The recording took two working days and cost about 85% less than a conventional studio session.

We then fine-tuned FastPitch and VITS models on the original data plus these recordings.

## Results

Eight expert listeners rated each synthesised word as intelligible or not, counting partially intelligible words as errors. Adding the volunteer recordings reduced OOV errors substantially for both models and both languages:

<figure class="pfig" data-kind="bars" markdown="0"><script type="application/json">{"title": "Fewer mispronounced unseen words after adding two days of volunteer recordings", "sub": "Relative reduction in out-of-vocabulary intelligibility errors", "format": "pct", "max": 50, "ticks": [0, 25, 50], "labelHead": "Model and language", "valueHead": "Error reduction", "alt": "Bar chart of error reductions: FastPitch Hindi 40.6%, FastPitch Tamil 36.3%, VITS Tamil 30.9%, VITS Hindi 22.5%.", "source": "Source: IndicOOV paper, Table 2.", "rows": [{"label": "FastPitch, Hindi", "value": 40.6, "mark": true}, {"label": "FastPitch, Tamil", "value": 36.3}, {"label": "VITS, Tamil", "value": 30.9}, {"label": "VITS, Hindi", "value": 22.5, "mark": true}]}</script></figure>

Crucially, the voice did not change. Speaker similarity and perceptual quality stayed comparable to the original models: for the Hindi FastPitch female voice, speaker similarity went from 0.80 to 0.79 and ViSQOL from 3.02 to 3.09. The model learned the missing sounds from the volunteers but kept speaking in the original artist's voice.

The data did not even need to match the target voice's gender. Training on female-only volunteer data cut Hindi errors for both the female voice (0.28 to 0.15) and the male voice (0.20 to 0.11).

## Limitations

The gains were not uniform: some categories got slightly worse, such as Tamil FastPitch on abbreviations. Voice quality was checked with objective metrics rather than listening tests. Budget limited recording to about 2,000 words per language, and the bigram cap was set empirically. In-vocabulary error rates also remain high, a reminder that these are low-resource systems to begin with.

## Takeaway

If a deployed TTS system stumbles on new words, you do not necessarily need your original voice artist or a studio. A day or two of volunteers reading targeted word lists can close much of the gap.

## Resources

- Paper: [arXiv 2407.13435](https://arxiv.org/abs/2407.13435)
- Benchmark and recording scripts: [IndicOOV on GitHub](https://github.com/AI4Bharat/IndicOOV)

The volunteer recordings are not released, to protect the volunteers' privacy. This work was done at AI4Bharat and IIT Madras with Srija Anand, Praveen Srinivasa Varadhan, Giri Raju and Mitesh M. Khapra.
