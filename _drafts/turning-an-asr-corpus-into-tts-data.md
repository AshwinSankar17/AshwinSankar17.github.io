---
layout: paper-post
title: "Turning an ASR corpus into TTS data: IndicVoices-R"
description: How we restored 1,704 hours of crowd-sourced speech in all 22 scheduled Indian languages to TTS quality, and why speaker diversity matters more than studio polish for zero-shot TTS.
paper: https://arxiv.org/abs/2409.05356
---

Modern TTS models learn from thousands of hours of speech by thousands of speakers. For English that data comes from audiobooks and podcasts. For most Indian languages it does not exist: before this work, public Indian TTS datasets covered at most 14 of the 22 scheduled languages, typically with one or two professional speakers per language reading prepared text.

Speech recognition, however, has a much larger resource. IndicVoices, collected by AI4Bharat, contains speech from thousands of speakers across all 22 languages, including spontaneous speech. It was recorded for ASR, in ordinary rooms on ordinary devices, so it is far too noisy for TTS as it stands. In *IndicVoices-R*, presented at NeurIPS 2024 (Datasets and Benchmarks), we asked whether it could be restored to TTS quality.

## The restoration pipeline

We used only the 44.1 kHz recordings of read and extempore speech, discarding clips longer than 30 seconds, and passed them through three restoration models before filtering:

<figure class="pfig" data-kind="steps" markdown="0"><script type="application/json">{"kind": "steps", "title": "From a crowd-sourced ASR clip to a TTS training utterance", "steps": [{"title": "Separate", "text": "HTDemucs splits speech from background sounds."}, {"title": "Dereverberate", "text": "VoiceFixer removes the room's echo."}, {"title": "Enhance", "text": "DeepFilterNet3 removes artefacts VoiceFixer introduces."}, {"title": "Filter", "text": "Keep clips that pass thresholds on reverberation, noise, duration, pitch and speaking rate."}, {"title": "Verify text", "text": "Keep clips whose two independent transcripts agree within 5% CER."}]}</script></figure>

We then kept only utterances that met strict acoustic thresholds:

- **Reverberation**: C50 of at least 30 dB
- **Noise**: signal-to-noise ratio of at least 25 dB
- **Duration**: between 0.2 and 30 seconds
- **Pitch**: mean at most 350 Hz, standard deviation at most 150 Hz, to exclude clips where restoration had distorted the voice
- **Speaking rate**: at most 30 characters per second

IndicVoices transcripts were produced in two independent passes, so the last step excludes any utterance where the two disagree by more than 5% character error rate. Finally, audio was loudness-normalised. Text was left verbatim, without normalisation.

## The dataset

IndicVoices-R contains 1,704 hours of speech from 10,496 speakers in all 22 scheduled languages: 689,568 utterances and more than a million unique words. Most of it (1,589 hours) is extempore speech, with 115 hours read. It is close to balanced by gender, with 5,030 male and 5,466 female speakers, and spans four age groups from 18 to over 60. For nine languages (Dogri, Kashmiri, Konkani, Maithili, Nepali, Sanskrit, Santali, Sindhi and Urdu), it is the first open TTS data of any kind.

The restored audio is cleaner than many people expect from crowd-sourced data. Its C50 of 53.45 dB is slightly above Google's crowd-sourced Indian TTS corpus, and its SNR is 60.47 dB. Its overall naturalness score (3.38 N-MOS) is still below studio datasets such as IndicTTS (4.29). That is the trade-off this dataset makes, and the next result shows why it is worth making.

## A benchmark for speaker generalisation

Zero-shot TTS, cloning a voice from a few seconds of audio, should be tested on voices the model has never heard, across the full range of ages and genders. We built the IV-R Benchmark for this purpose. Its zero-shot test set holds out the two speakers with the least data in every combination of gender and age group: 352 speakers and 15.55 hours. Few-shot and many-shot splits are sampled evenly across gender, age, duration and pitch.

## What speaker diversity buys

We fine-tuned VoiceCraft, an 830M-parameter zero-shot TTS model, once on IndicTTS and once on IndicVoices-R, using graphemes as input because phonemisers do not exist for many Indian languages.

| Fine-tuned on | Naturalness (NORESQA) | Speaker similarity |
|---|---|---|
| IndicTTS | 3.83 | 78.93 |
| IndicVoices-R | 3.64 | 88.18 |

The model trained on studio data sounds slightly more natural, but it is much worse at sounding like the speaker it was asked to imitate. Training on ten thousand ordinary voices improved speaker similarity by more than nine points at a small cost in naturalness. For zero-shot TTS, breadth of speakers matters more than studio polish.

The resulting model is the first TTS system to support all 22 scheduled Indian languages.

## Limitations

The 8 kHz conversational part of IndicVoices could not be used. The restored data is not at studio quality, and the source corpus may carry the biases of its collection.

## Resources

- Paper: [arXiv 2409.05356](https://arxiv.org/abs/2409.05356), NeurIPS 2024 (Datasets and Benchmarks)
- Data and code: [IndicVoices-R on GitHub](https://github.com/AI4Bharat/IndicVoices-R), released under CC BY 4.0

This work was done at AI4Bharat and IIT Madras with Srija Anand, Praveen Srinivasa Varadhan, Sherry Thomas, Mitesh M. Khapra and colleagues.
