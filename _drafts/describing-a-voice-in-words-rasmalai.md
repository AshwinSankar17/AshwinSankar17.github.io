---
layout: paper-post
title: "Describing a voice in words: RASMALAI and Indic Parler-TTS"
description: How we built 13,000 hours of Indian-language speech annotated with natural-language descriptions, and trained the first open description-guided TTS model for Indian languages.
paper: https://arxiv.org/abs/2505.18609
---

Most TTS systems offer a fixed menu of voices. Description-guided TTS replaces the menu with a sentence: *a young woman speaks quickly and cheerfully in a quiet room*, and the model produces speech that matches. The approach has advanced rapidly for English and a few other high-resource languages. For Indian languages it had not started, for a simple reason: there was no data to train it on.

In *RASMALAI*, presented at Interspeech 2025 with collaborators at Hugging Face, we built that data and the first open model trained on it.

## The data gap

Description-guided TTS needs speech paired with text that describes *how* it was spoken. Existing Indian speech corpora fall into two groups. Studio datasets are clean but small, with one or two speakers per language. Large crowd-sourced corpora have thousands of speakers but carry no descriptive annotation at all. Neither offers the structured descriptions the task requires.

## Building RASMALAI

We started from the largest Indian speech corpora available and annotated them automatically. The sources include IndicVoices (over 7,200 hours from 16,237 speakers in 22 languages), its restored TTS subset IndicVoices-R, the expressive Rasa dataset, IndicTTS, LIMMITS and, for accented English, GLOBE.

For each utterance we extracted acoustic attributes and discretised them into categories a person would use:

- **Pitch**: level and variation
- **Speaking rate**
- **Signal-to-noise ratio and C50**: how noisy and how reverberant the recording is
- **PESQ**: overall recording quality

We combined these with the metadata the source corpora already provide where available: age, gender, speaker identity, emotion and speaking style.

An instruction-tuned language model (Llama-3.1-8B-Instruct) then turned each set of attributes into three English descriptions: a detailed one, a concise one, and a deliberately incomplete one that omits some attributes so the model learns to cope with partial instructions. The detailed description was also translated into the speaker's language with IndicTrans2, so every utterance has a description in its own language as well as in English.

The result is about 13,000 hours of speech with roughly 24 million descriptions. For comparison, the largest previous open description-annotated dataset, in English, had 585 hours.

We release it in two forms: the full set for pre-training, and a smaller studio-quality subset with named speakers for fine-tuning.

## Indic Parler-TTS

To show what the data makes possible, we trained Indic Parler-TTS on top of Parler-TTS Mini v1. The main architectural change was the tokenizer: we replaced the default with an expanded Llama 2 tokenizer that segments Indian scripts into sensible sub-words. The model was pre-trained on the full 13,000 hours in 24 languages, then fine-tuned on 1,804 hours of studio-quality speech in 18 languages, using 32 H100 GPUs for a day and a half.

## Results

**Naturalness.** In a MUSHRA test on seen speakers, Indic Parler-TTS scored 81.7, against 73.0 for an IndicVoiceCraft baseline and 89.7 for human recordings. In several languages it came close to human speech: 88.0 against 91.8 in Marathi, and 84.8 against 87.7 in Maithili. The largest gains over the baseline came in lower-resource languages, such as Assamese (82.1 against 61.6) and Nepali (75.4 against 55.0).

**Following instructions.** We checked whether generated speech actually has the attributes the description asked for. Accuracy was 99.3% for reverberation, 97.1% for speaking rate, 96.8% for noise level and 96.6% for pitch variation. Recording quality was the weakest at 80.4%, which we attribute to fine-tuning on studio data that offers little variety in quality.

<figure class="pfig" data-kind="bars" markdown="0"><script type="application/json">{"title": "How often the generated speech had the attribute the description asked for", "sub": "Indic Parler-TTS, attribute accuracy", "format": "pct", "max": 100, "ticks": [0, 25, 50, 75, 100], "labelHead": "Attribute", "valueHead": "Accuracy", "alt": "Bar chart of attribute accuracy: reverberation 99.3%, speaking rate 97.1%, noise level 96.8%, pitch variation 96.6%, pitch level 86.2%, recording quality 80.4%.", "source": "Source: RASMALAI, Table 6.", "rows": [{"label": "Reverberation (C50)", "value": 99.3, "mark": true}, {"label": "Speaking rate", "value": 97.1}, {"label": "Noise level (SNR)", "value": 96.8}, {"label": "Pitch variation", "value": 96.6}, {"label": "Pitch level", "value": 86.2}, {"label": "Recording quality (PESQ)", "value": 80.4, "mark": true}]}</script></figure>

**Emotion.** When human listeners classified the emotion of generated speech, fear and happiness were recognised most reliably (85.1% and 84.7%), followed by surprise (78.8%) and anger (72.5%). Sadness was the hardest at 65.4%, and was mistaken for fear 15.2% of the time.

**Cross-lingual expression.** We also tested whether expressive styles transfer to speakers who never recorded them. Expressiveness was highest for speakers of the same language (86.7 MUSHRA), lower for speakers of related languages (80.9) and lowest for unrelated language families (76.0). Expression transfers across Indian languages, but less well across language families.

In total, 307 listeners rated 5,078 utterances across these tests.

## Limitations

Our main baseline is a zero-shot voice-cloning system rather than another description-guided model, because no description-guided model for Indian languages existed to compare against. Emotion rendering remains imperfect, particularly for sadness and for neutral speech, which listeners often heard as emotional. Control over recording quality is the weakest attribute.

## Resources

- Paper: [arXiv 2505.18609](https://arxiv.org/abs/2505.18609)
- Model: [Indic Parler-TTS on Hugging Face](https://huggingface.co/ai4bharat/indic-parler-tts), with a [demo](https://huggingface.co/spaces/ai4bharat/indic-parler-tts)

This work was done at AI4Bharat and IIT Madras with Yoach Lacombe and Sanchit Gandhi of Hugging Face.
