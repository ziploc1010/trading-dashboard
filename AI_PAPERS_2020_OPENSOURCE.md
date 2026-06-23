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

## YouTube Explainer Coverage

Verified coverage by the three channels you named. **Important caveat:** YouTube
(and Class Central / channel pages) are egress-blocked in this research
environment, so direct page fetches return 403. Every entry below rests on
web-search snippet evidence — channel-attributed search results, Class Central
"from <channel>" index pages, and the creators' own X/LinkedIn/Patreon posts —
not on opening the video itself. Treat links as high-confidence-but-unclicked.

### Yannic Kilcher — [@YannicKilcher](https://www.youtube.com/@YannicKilcher)
His "Paper Explained" catalog is deepest in the 2020–2023 window. Verified:

| Paper | Video | Link |
|---|---|---|
| Mamba | Mamba: Linear-Time Sequence Modeling (Paper Explained) | https://www.youtube.com/watch?v=9dSkvxS2EB0 |
| RWKV | RWKV: Reinventing RNNs for the Transformer Era | https://www.youtube.com/watch?v=x8pW19wKfXQ |
| RetNet | Retentive Network: A Successor to Transformer | https://www.youtube.com/watch?v=ec56a8wmfRk |
| xLSTM | xLSTM: Extended Long Short-Term Memory | https://www.youtube.com/watch?v=0OaEv1a5jUM |
| Byte Latent Transformer | Patches Scale Better Than Tokens (Paper Explained) | confirmed on channel; clean watch ID not captured |
| ViT | An Image Is Worth 16x16 Words (Paper Explained) | https://www.youtube.com/watch?v=8phM16htKbU |
| GPT-3 | Language Models are Few-Shot Learners | https://www.youtube.com/watch?v=SY5PvZrJhLE |
| LLaMA 1 | Open and Efficient Foundation Language Models | confirmed via his LinkedIn; ID not captured |
| Llama 2 | Open Foundation and Fine-Tuned Chat Models | https://www.youtube.com/watch?v=HyppoCyOwfY |
| Mixtral | Mixtral of Experts (Paper Explained) | https://www.youtube.com/watch?v=mwO6v4BlgZQ |
| Switch Transformer | Scaling to Trillion Parameter Models | https://www.youtube.com/watch?v=iAR8LkkMMIM |
| Tree of Thoughts | Deliberate Problem Solving with LLMs | https://www.youtube.com/watch?v=ut5kp56wW_4 |
| CLIP | Connecting Text and Images (Paper Explained) | https://www.youtube.com/watch?v=T9XSU0pKX2E |
| NeRF | Representing Scenes as Neural Radiance Fields | https://www.youtube.com/watch?v=CRlN-cYFxTk |
| AlphaFold 2 | AI Breakthrough in Protein Folding | https://www.youtube.com/watch?v=B9PL__gVxLI |
| AlphaTensor | New Algorithms for Matrix Multiplication | https://www.youtube.com/watch?v=8ILk4Wjo5rc |

Partial/adjacent: **BLOOM** and **Whisper** appear only in his `[ML News]` segments, not as dedicated explainers; his **DDPM**-area video covers Dhariwal & Nichol's "Diffusion Models Beat GANs," not the original Ho et al. 2020 paper. He is also a listed **co-author on OLMo**. Not found as dedicated explainers: S4, Hyena, HRM, Large Concept Models, FlashAttention, LoRA/QLoRA, GPTQ, Chinchilla, CoT, InstructGPT, DPO, Toolformer, ReAct, SAM, Stable Diffusion, 3D Gaussian Splatting.
Bonus (not on the main list): **Gato** (https://www.youtube.com/watch?v=kT6DYKgWNHg), **MLP-Mixer** (https://www.youtube.com/watch?v=7K4Z8RqjWIk), AlphaCode, Decision Transformer.

### AI Bites — [@AIBites](https://www.youtube.com/@AIBites)
Channel is well-indexed on Class Central, so "not found" here is meaningful. Verified paper explainers from your list:

| Paper | Evidence |
|---|---|
| xLSTM | Class Central "from AI Bites" page (companion article on ai-bites.net) |
| LoRA | Class Central "from AI Bites" page |
| QLoRA | ai-bites.net article — "QLoRA — Train your LLMs on a Single GPU" |
| DeepSeek-R1 | Class Central "from AI Bites" page (V3 specifically not found) |
| Segment Anything (SAM) | Class Central "from AI Bites" page |

Other genuine AI Bites paper videos surfaced (outside your list): ImageBind, LLaVA, ControlNet, Lumiere, Stable **Video** Diffusion, LLaDA, "Transformers without Normalization" (DynamicTanh), Qwen 2.5 Coder. Not found from your list: Mamba, S4, RWKV, RetNet, Hyena, HRM, Large Concept Models, BLT, FlashAttention, GPTQ, Chinchilla, MoE, GPT-3, LLaMA, Mistral, OLMo, BLOOM, CoT, InstructGPT, DPO, Toolformer, ReAct, ToT, DDPM, core Stable/Latent Diffusion, ViT, CLIP, Whisper, NeRF, 3DGS, AlphaFold, AlphaTensor.

### Gabriel Mongaras — [@GabrielMongaras](https://www.youtube.com/@GabrielMongaras)
His channel focuses on very recent attention/efficiency/architecture and diffusion deep-dives (he's an ML researcher who has published on Mamba-style linear attention himself — the "2Mamba2Furious" paper). Verified from your list:

| Paper | Video | Link |
|---|---|---|
| Vision Transformer (ViT) | Vision Transformer (ViT) | https://www.youtube.com/watch?v=kxan5Tvui60 |
| Segment Anything (SAM) | SAM — Foundational Model Deep Dive | https://www.youtube.com/watch?v=X2b_BD_LgwU |
| FlashAttention | FlashAttention Explained: Theory + Triton Implementation | https://www.youtube.com/watch?v=orKwx_FUyug |
| DeepSeek (V3/R1) | Native Sparse Attention — Secret Sauce Behind DeepSeek R1 | https://www.youtube.com/watch?v=zlJWoODgKrc |
| DPO | Direct Preference Optimization (DPO) Explained | https://www.youtube.com/watch?v=HCFTXTn1PHA *(medium-high confidence)* |

Close-but-not-exact (he covers the *successor* paper, not the one on your list):
**DoRA** instead of LoRA/QLoRA (https://www.youtube.com/watch?v=m7KQdGSr0Dg); **RWKV-7 "Goose"** instead of original RWKV (https://www.youtube.com/watch?v=Vz_ud4x0YDs); **Soft MoE** instead of Switch Transformer (https://www.youtube.com/watch?v=-IBJ1CRO9Zw). His DeepSeek video is on the V3 / Native Sparse Attention architecture rather than an R1 reasoning/RL explainer.

Not found (no URL verifiably tied to his channel): original Mamba (he wrote a *paper* on it but no breakdown video surfaced), S4, RetNet, Hyena, xLSTM, HRM, Large Concept Models, BLT, GPTQ, Chinchilla, Switch Transformer, GPT-3, LLaMA, Mistral/Mixtral, OLMo, BLOOM, CoT, InstructGPT, Toolformer, ReAct, ToT, DDPM (video), Stable Diffusion (video), CLIP, Whisper, NeRF, 3DGS, AlphaFold, AlphaTensor.
Bonus (not on the main list): Titans (https://www.youtube.com/watch?v=lWgFuHy_m-c), ATLAS (https://www.youtube.com/watch?v=cNfX1aRr9Hg), Diffusion Transformers/DiT/MMDiT (https://www.youtube.com/watch?v=jNPmSjrxGtY), DALL-E 3 (https://www.youtube.com/watch?v=2NmRJxaUwyE), Cached Transformers (https://www.youtube.com/watch?v=DAAcndZl19s), Boundary Attention (https://www.youtube.com/watch?v=CEoOMDN9g2g).

---

## Notes & sources to verify
- Years are first public release (arXiv/preprint) where applicable; some have later journal versions.
- "OSS" links point to the canonical repo; for closed-weight papers (GPT-3, Chinchilla, InstructGPT) the method is open but weights are not.
- Coverage attributions (AI Bites / Yannic Kilcher / Gabriel Mongaras) are general — each channel covers many of these; check their back catalogs for the specific explainer.

*Generated as a starting point — please fact-check links and add any favorites I missed.*
