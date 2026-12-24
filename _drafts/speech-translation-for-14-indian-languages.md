---
layout: paper-post
title: "Speech translation for 14 Indian languages: BhasaAnuvaad and IndicSeamless"
description: How we mined the largest speech translation corpus for Indian languages, and what fine-tuning a direct speech translation model on it achieves against cascaded systems.
paper: https://arxiv.org/abs/2411.04699
---

Speech translation turns speech in one language into text in another. For Indian languages it matters for the same reasons speech recognition does: lectures, government broadcasts and everyday conversation reach far more people when they can be understood across languages. Progress has been held back by data. Public speech translation corpora for Indian languages are small, cover few languages and are concentrated in a narrow set of domains.

In our ACL 2025 paper, we address this with BhasaAnuvaad, a speech translation corpus of more than 44,000 hours covering 14 Indian languages and English, and IndicSeamless, a direct speech translation model trained on it.

## Three kinds of data

BhasaAnuvaad combines three sources, each with different strengths.

**Existing datasets.** We collected what already existed, including Indic-TEDST, FLEURS, Khan Academy material and a recreated SeamlessAlign for five languages.

**Mined data.** Much of India's spoken content already has transcripts and translations, but they are not aligned at the sentence level. We mined parallel speech from sources such as Spoken Tutorial, NPTEL lectures (more than 22,500 hours of STEM content across ten languages), Mann Ki Baat, VaaniPedia and WordProject.

**Synthetic data.** Mined data is mostly read or lecture speech. To add conversational speech, we took transcripts from IndicVoices, translated them into English with Llama-3.1-405B-Instruct and synthesised English speech with Indic Parler-TTS. In a human check of 1,000 documents per language, these translations averaged 8 out of 10.

The corpus covers Assamese, Bengali, Gujarati, Hindi, Kannada, Malayalam, Marathi, Nepali, Odia, Punjabi, Sindhi, Tamil, Telugu and Urdu, in both directions with English.

## ST-Aligner: mining parallel speech

To mine aligned pairs at this scale, we built ST-Aligner, a four-stage pipeline:

<figure class="pfig" data-kind="steps" markdown="0"><script type="application/json">{"kind": "steps", "title": "ST-Aligner: from a transcribed recording to aligned translation pairs", "steps": [{"title": "Normalise", "text": "Resample audio to 16 kHz mono and clean the transcripts."}, {"title": "Restore punctuation", "text": "Llama-3.1-405B-Instruct adds the sentence boundaries spoken transcripts lack."}, {"title": "Align audio", "text": "Silero VAD splits long audio; the NeMo Forced Aligner matches each sentence to its speech."}, {"title": "Align translations", "text": "SONAR embeddings pair each sentence with its translation by cosine similarity."}]}</script></figure>

Every pair carries two scores: an alignment score for how well the audio matches the transcript, and a mining score for how well the transcript matches its translation. We release the full corpus with both scores rather than a single filtered version, so users can choose their own trade-off between size and precision. For training, we kept pairs with a mining score of at least 0.6 and an alignment score of at least 0.8.

## IndicSeamless

We fine-tuned SeamlessM4T-v2-Large, a direct speech translation model, on the filtered corpus and compared it with direct and cascaded systems: SeamlessM4T itself, Azure speech translation, and pipelines that pair a speech recogniser (Whisper, IndicConformer or SeamlessM4T) with the IndicTrans2 translation model.

The results, measured in chrF++ and averaged across languages, depend on the direction of translation.

**Indian languages to English.** IndicSeamless was the strongest system on both test sets: 54.4 on FLEURS and 56.4 on our BhasaAnuvaad test set, against 47.2 and 46.2 for the original SeamlessM4T. That is a gain of about 10 chrF++ on our test set, and it also beats the best cascade (IndicConformer with IndicTrans2, at 52.6 and 51.4).

<figure class="pfig" data-kind="bars" markdown="0"><script type="application/json">{"title": "Translating Indian-language speech into English", "sub": "chrF++ on the BhasaAnuvaad test set, averaged across languages (higher is better)", "max": 60, "ticks": [0, 20, 40, 60], "labelHead": "System", "valueHead": "chrF++", "alt": "Bar chart of chrF++ into English: IndicSeamless 56.4, IndicConformer plus IndicTrans2 51.4, SeamlessM4T ASR plus IndicTrans2 50.6, SeamlessM4T cascade 49.2, SeamlessM4T direct 46.2, Azure 39.4.", "source": "Source: BhasaAnuvaad, Table 2.", "rows": [{"label": "IndicSeamless (ours)", "value": 56.4, "mark": true}, {"label": "IndicConformer + IndicTrans2", "value": 51.4}, {"label": "SeamlessM4T ASR + IndicTrans2", "value": 50.6}, {"label": "SeamlessM4T cascade", "value": 49.2}, {"label": "SeamlessM4T (direct)", "value": 46.2, "mark": true}, {"label": "Azure", "value": 39.4}]}</script></figure>

**English to Indian languages.** Here direct and cascaded systems are closely matched. IndicSeamless improved substantially on the original SeamlessM4T (44.8 against 33.2 on our test set), but a cascade of Whisper and IndicTrans2 was marginally ahead on both test sets (44.8 on ours, 50.4 against 49.5 on FLEURS).

The broader lesson is that, with enough in-domain data, a single direct model can match or exceed a carefully assembled cascade, which is simpler to deploy and avoids compounding the errors of two models.

## Limitations

Spontaneous speech is still underrepresented, and domains such as informal dialogue, social media, medicine and law are largely absent. FLEURS is read speech, so strong results on it do not guarantee robustness on conversational audio. Our own test set is held out from the same pool as the training data, so in-domain results should be read with that in mind. Mining quality is also weaker for the lowest-resource languages, such as Assamese and Sindhi.

## Resources

- Paper: [arXiv 2411.04699](https://arxiv.org/abs/2411.04699), ACL 2025 (Main Conference)
- Data and code: [BhasaAnuvaad on Hugging Face](https://huggingface.co/BhasaAnuvaad) and [GitHub](https://github.com/BhasaAnuvaad)

This work was done at AI4Bharat and IIT Madras with Sparsh Jain, Raj Dabre, Anoop Kunchukuttan and Mitesh M. Khapra, among others.
