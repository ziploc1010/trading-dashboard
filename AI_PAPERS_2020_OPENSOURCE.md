# Famous AI Papers Since 2020 (Press + Open Source)

A curated list of influential AI/ML papers released since 2020 that (a) received
significant press / community attention and (b) have open-source code or weights.
Many were covered by popular explainer channels such as **AI Bites**, **Yannic
Kilcher**, and **Gabriel Mongaras**.

> Legend — OSS: 🟢 code + weights, 🟡 code only (or weights only), 🔵 reference/3rd‑party impl.

---

## New Architectures (beyond the vanilla Transformer)

| Paper | Year | Org / Authors | What it is | OSS |
|---|---|---|---|---|
| **Mamba: Linear-Time Sequence Modeling with Selective State Spaces** | 2023 | Albert Gu, Tri Dao (CMU/Princeton) | Selective state-space model (SSM) that rivals Transformers with linear-time inference. Huge hype as a possible attention replacement. | 🟢 [state-spaces/mamba](https://github.com/state-spaces/mamba) |
| **Mamba-2 / "Transformers are SSMs" (SSD)** | 2024 | Tri Dao, Albert Gu | State-Space Duality framework connecting SSMs and attention; faster Mamba. | 🟢 [state-spaces/mamba](https://github.com/state-spaces/mamba) |
| **S4: Efficiently Modeling Long Sequences with Structured State Spaces** | 2021 | Albert Gu et al. (Stanford) | The structured SSM that kicked off the whole SSM line; SOTA on Long Range Arena. | 🟢 [state-spaces/s4](https://github.com/state-spaces/s4) |
| **RWKV: Reinventing RNNs for the Transformer Era** | 2023 | Bo Peng (BlinkDL) + community | Attention-free RNN that trains like a Transformer; fully open community project. | 🟢 [BlinkDL/RWKV-LM](https://github.com/BlinkDL/RWKV-LM) |
| **RetNet: Retentive Network** | 2023 | Microsoft Research | "Retention" mechanism aiming for the training parallelism of Transformers + cheap inference of RNNs. | 🔵 [microsoft/torchscale](https://github.com/microsoft/torchscale) |
| **Hyena Hierarchy** | 2023 | Stanford (Hazy Research) | Subquadratic attention-free operator using long convolutions + gating. | 🟢 [HazyResearch/safari](https://github.com/HazyResearch/safari) |
| **xLSTM: Extended Long Short-Term Memory** | 2024 | Sepp Hochreiter et al. (NXAI/JKU) | Modernized LSTM (sLSTM/mLSTM) scaled to LLM sizes; press as "LSTM strikes back." | 🟢 [NX-AI/xlstm](https://github.com/NX-AI/xlstm) |
| **HRM: Hierarchical Reasoning Model** | 2025 | Sapient Intelligence | Tiny (~27M) brain-inspired recurrent model with two-timescale reasoning; strong on ARC/Sudoku/maze with little data. | 🟢 [sapientinc/HRM](https://github.com/sapientinc/HRM) |
| **Large Concept Models (LCM)** | 2024 | Meta AI (FAIR) | Models that predict in a sentence/concept embedding space (SONAR) instead of tokens. | 🟢 [facebookresearch/large_concept_model](https://github.com/facebookresearch/large_concept_model) |
| **Byte Latent Transformer (BLT)** | 2024 | Meta AI | Tokenizer-free, dynamic byte-patching architecture; press as "the end of tokenizers." | 🟢 [facebookresearch/blt](https://github.com/facebookresearch/blt) |

## Efficiency, Attention & Training Tricks

| Paper | Year | Org / Authors | What it is | OSS |
|---|---|---|---|---|
| **FlashAttention** | 2022 | Tri Dao et al. (Stanford) | IO-aware exact attention; became default in nearly all LLM training stacks. | 🟢 [Dao-AILab/flash-attention](https://github.com/Dao-AILab/flash-attention) |
| **FlashAttention-2 / -3** | 2023/2024 | Tri Dao et al. | Major throughput improvements; FA-3 tuned for Hopper GPUs. | 🟢 [Dao-AILab/flash-attention](https://github.com/Dao-AILab/flash-attention) |
| **LoRA: Low-Rank Adaptation** | 2021 | Microsoft | Cheap fine-tuning by training low-rank adapters; foundational to the fine-tune ecosystem. | 🟢 [microsoft/LoRA](https://github.com/microsoft/LoRA) |
| **QLoRA: Efficient Finetuning of Quantized LLMs** | 2023 | Tim Dettmers et al. (UW) | 4-bit (NF4) + LoRA; fine-tune 65B on a single GPU. | 🟢 [artidoro/qlora](https://github.com/artidoro/qlora) |
| **GPTQ** | 2022 | IST Austria | Accurate post-training 3/4-bit quantization for LLMs. | 🟢 [IST-DASLab/gptq](https://github.com/IST-DASLab/gptq) |
| **Chinchilla: Training Compute-Optimal LLMs** | 2022 | DeepMind | The scaling-laws paper that reset how everyone budgets data vs. params. | 🔵 (analysis open; weights closed) |
| **Switch Transformer / Mixture-of-Experts scaling** | 2021 | Google | Sparse MoE scaling to trillion params; foundation of modern MoE LLMs. | 🟡 [google/flaxformer (t5x MoE)](https://github.com/google-research/t5x) |

## Foundational LLMs & Open Weights

| Paper | Year | Org / Authors | What it is | OSS |
|---|---|---|---|---|
| **GPT-3: Language Models are Few-Shot Learners** | 2020 | OpenAI | The paper that launched the LLM era and "in-context learning." | 🔵 (closed weights) |
| **LLaMA / Llama 2 / Llama 3** | 2023–2024 | Meta AI | Open(-ish) weight LLM family that catalyzed the local-LLM movement. | 🟢 [meta-llama/llama-models](https://github.com/meta-llama/llama-models) |
| **Mistral 7B / Mixtral 8x7B** | 2023 | Mistral AI | Strong small dense model + open sparse MoE; Apache-2.0. | 🟢 [mistralai/mistral-inference](https://github.com/mistralai/mistral-inference) |
| **DeepSeek-V3 / DeepSeek-R1** | 2024/2025 | DeepSeek | Open MoE base + RL-trained reasoning model; major press for matching frontier reasoning cheaply. | 🟢 [deepseek-ai/DeepSeek-R1](https://github.com/deepseek-ai/DeepSeek-R1) |
| **OLMo: Accelerating the Science of Language Models** | 2024 | Allen AI (AI2) | Fully open LLM — data, code, weights, logs. | 🟢 [allenai/OLMo](https://github.com/allenai/OLMo) |
| **BLOOM** | 2022 | BigScience | 176B multilingual open LLM from a global collaboration. | 🟢 [bigscience-workshop](https://github.com/bigscience-workshop) |
| **Gemma / Gemma 2** | 2024 | Google DeepMind | Open-weight models distilled from Gemini research. | 🟢 [google-deepmind/gemma](https://github.com/google-deepmind/gemma) |

## Reasoning, RLHF & Agents

| Paper | Year | Org / Authors | What it is | OSS |
|---|---|---|---|---|
| **Chain-of-Thought Prompting** | 2022 | Google Brain | Showed step-by-step prompting unlocks reasoning; spawned the whole "reasoning" wave. | 🔵 (method; many impls) |
| **InstructGPT: Training LMs to follow instructions with human feedback** | 2022 | OpenAI | The RLHF recipe behind ChatGPT. | 🔵 (closed; TRL reproduces) |
| **DPO: Direct Preference Optimization** | 2023 | Stanford | RLHF without a reward model / RL loop; now a standard alignment method. | 🟢 [eric-mitchell/direct-preference-optimization](https://github.com/eric-mitchell/direct-preference-optimization) |
| **Toolformer: LMs Can Teach Themselves to Use Tools** | 2023 | Meta AI | Self-supervised API/tool use; early agentic-tooling milestone. | 🔵 (3rd-party impls) |
| **ReAct: Synergizing Reasoning and Acting** | 2022 | Princeton/Google | Reason+act loop underpinning most LLM agent frameworks. | 🟢 [ysymyth/ReAct](https://github.com/ysymyth/ReAct) |
| **Tree of Thoughts** | 2023 | Princeton/DeepMind | Deliberate search over reasoning branches. | 🟢 [princeton-nlp/tree-of-thought-llm](https://github.com/princeton-nlp/tree-of-thought-llm) |

## Diffusion, Vision & Multimodal

| Paper | Year | Org / Authors | What it is | OSS |
|---|---|---|---|---|
| **DDPM: Denoising Diffusion Probabilistic Models** | 2020 | UC Berkeley (Ho et al.) | The paper that made diffusion models work; basis of all modern image gen. | 🟢 [hojonathanho/diffusion](https://github.com/hojonathanho/diffusion) |
| **Latent Diffusion / Stable Diffusion** | 2022 | CompVis / Stability AI | Diffusion in latent space → open, runnable text-to-image; massive press. | 🟢 [CompVis/latent-diffusion](https://github.com/CompVis/latent-diffusion) |
| **ViT: An Image is Worth 16x16 Words** | 2020 | Google | Transformers for vision; reshaped computer vision. | 🟢 [google-research/vision_transformer](https://github.com/google-research/vision_transformer) |
| **CLIP: Learning Transferable Visual Models from NL Supervision** | 2021 | OpenAI | Image-text contrastive model powering retrieval + text-to-image guidance. | 🟢 [openai/CLIP](https://github.com/openai/CLIP) |
| **Segment Anything (SAM / SAM 2)** | 2023/2024 | Meta AI | Promptable segmentation foundation model + huge dataset. | 🟢 [facebookresearch/segment-anything](https://github.com/facebookresearch/segment-anything) |
| **Whisper: Robust Speech Recognition via Large-Scale Weak Supervision** | 2022 | OpenAI | Open multilingual ASR that became the default for transcription. | 🟢 [openai/whisper](https://github.com/openai/whisper) |
| **NeRF: Representing Scenes as Neural Radiance Fields** | 2020 | UC Berkeley/Google | Novel-view synthesis breakthrough; launched a whole subfield. | 🟢 [bmild/nerf](https://github.com/bmild/nerf) |
| **3D Gaussian Splatting** | 2023 | Inria | Real-time radiance fields; major press, displaced much NeRF work. | 🟢 [graphdeco-inria/gaussian-splatting](https://github.com/graphdeco-inria/gaussian-splatting) |

## Science & "Big Deal" Applications

| Paper | Year | Org / Authors | What it is | OSS |
|---|---|---|---|---|
| **AlphaFold 2** | 2021 | DeepMind | Solved protein structure prediction; one of the most-covered AI results ever. | 🟢 [deepmind/alphafold](https://github.com/google-deepmind/alphafold) |
| **AlphaTensor** | 2022 | DeepMind | Discovered faster matrix-multiplication algorithms via RL. | 🟢 [deepmind/alphatensor](https://github.com/google-deepmind/alphatensor) |

---

## Notes & sources to verify
- Years are first public release (arXiv/preprint) where applicable; some have later journal versions.
- "OSS" links point to the canonical repo; for closed-weight papers (GPT-3, Chinchilla, InstructGPT) the method is open but weights are not.
- Coverage attributions (AI Bites / Yannic Kilcher / Gabriel Mongaras) are general — each channel covers many of these; check their back catalogs for the specific explainer.

*Generated as a starting point — please fact-check links and add any favorites I missed.*
