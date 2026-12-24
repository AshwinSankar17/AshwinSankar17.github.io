---
layout: paper-post
title: "How much data does expressive TTS need? Lessons from Rasa"
description: What we learned building the first expressive TTS dataset for Indian languages, including a data recipe for low-resource languages and why some emotions are harder than others.
paper: https://arxiv.org/abs/2407.14056
---

A neutral TTS voice reads well. An expressive one sounds happy, angry or afraid when the text calls for it. Building one is expensive: it needs emotional scripts, skilled voice artists who can perform those emotions convincingly, studio recording and careful quality control. When we started this work, public expressive TTS datasets existed only for English, French and Mandarin. There was none for any Indian language.

In *Rasa*, presented at Interspeech 2024, we built the first one, and used it to answer a practical question for anyone working in a low-resource language: how little data can you get away with?

## The dataset

Rasa covers Assamese, Bengali and Tamil, two language families, with the six basic emotions (happiness, sadness, anger, fear, disgust and surprise) alongside neutral speech. It contains 17.1 hours of Assamese, 17.0 hours of Bengali and 28.2 hours of Tamil, recorded by professional voice artists in a studio.

Three choices in building it are worth sharing.

**Choosing voices by ear.** Candidate artists submitted two to five minutes of emotional recordings, and listeners chose by majority preference. Native speakers of the standard broadcast dialect were preferred.

**Writing emotional scripts.** We generated about 1,800 English sentences, 300 per emotion, with language models, kept only those annotators agreed conveyed the intended emotion, and had them translated with instructions to preserve the emotion over the literal wording. Native writers added sentences from everyday scenarios, such as a customer discussing a loan with a banker. We rejected 2,075 sentences that did not carry their emotion.

**Covering the sounds of the language.** Neutral sentences were selected for syllabic coverage. A greedy algorithm repeatedly picked the shortest sentence containing the least-covered syllable. We chose syllables as a middle ground between phonemes, which are too few to capture context, and words, which are too many to cover.

Artists were paid industry rates and consented to their voices being used to train models that synthesise new sentences.

## Finding 1: coverage beats volume for neutral speech

We trained FastPitch models on Tamil neutral data of different sizes. One hour of randomly chosen sentences covered 49% of the language's syllables and produced barely intelligible speech, with a character error rate of 0.81. One hour of syllabically balanced sentences covered 73% of syllables and cut the error rate to 0.074, comparable to five hours of random data (0.085). Below one hour, no configuration produced intelligible speech.

<figure class="pfig" data-kind="bars" markdown="0"><script type="application/json">{"title": "Selecting sentences for syllable coverage beats recording more of them", "sub": "Character error rate of Tamil neutral TTS (lower is better)", "max": 1, "ticks": [0, 0.25, 0.5, 0.75, 1], "labelHead": "Training data", "valueHead": "CER", "alt": "Bar chart of character error rate: one hour of random sentences 0.812, one hour of syllable-balanced sentences 0.074, five hours of random sentences 0.085.", "source": "Source: Rasa, Table 2.", "rows": [{"label": "1 hour, random sentences", "value": 0.812, "mark": true}, {"label": "1 hour, syllable-balanced", "value": 0.074, "mark": true}, {"label": "5 hours, random sentences", "value": 0.085, "mark": true}]}</script></figure>

If your recording budget is small, spend it on carefully selected sentences rather than more random ones.

## Finding 2: expressiveness arrives quickly

Starting from five hours of neutral speech, we added increasing amounts of a single emotion. Expressiveness, measured with a MUSHRA test by 22 raters, rose steeply with the first few minutes. Happy speech went from 42.8 with 7.5 minutes of data to 75.8 with an hour. Fifteen minutes of an emotion was enough to reach the "Fair" band, and thirty minutes reached "Good".

## Finding 3: pool your emotions

Training one model on all emotions together generally beat training a separate model per emotion. The neutral data matters too: with 30 minutes per emotion, expressiveness rose from 57.3 with one hour of neutral speech to 66.1 with ten hours. The best configuration, ten hours of neutral speech with three hours per emotion, scored 68.7.

## The recipe

For a new language with a limited budget: one hour of syllabically balanced neutral speech plus 30 minutes per emotion produces a usable expressive system, rated "Fair". We confirmed the recipe on Assamese and Bengali, and on a small Hindi experiment with a different, female artist. More neutral data is the cheapest way to improve from there.

## Some emotions are harder than others

Sadness and anger were the easiest emotions to synthesise. Fear and surprise were the hardest, with the highest error rates and lowest expressiveness in every setting. When artists perform these emotions, the voice strains, pauses become irregular and speech sometimes stutters, all of which a model finds hard to learn. Listeners also often confused happy speech with neutral, which we trace to many mildly happy recordings in the data. Disgust was difficult with little data.

## Limitations

The detailed experiments were run on Tamil, with smaller replications in Assamese, Bengali and Hindi. The recordings come from a small number of professional artists, so we have not established how the recipe generalises across many speakers. Fear, surprise, disgust and mild happiness remain open problems.

## Resources

- Paper: [arXiv 2407.14056](https://arxiv.org/abs/2407.14056)
- Data and code: [Rasa on GitHub](https://github.com/AI4Bharat/Rasa)

This work was done at AI4Bharat and IIT Madras with Praveen Srinivasa Varadhan, who shares first authorship, Giri Raju and Mitesh M. Khapra.
