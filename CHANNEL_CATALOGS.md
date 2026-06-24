# Channel Catalogs — Yannic Kilcher & Gabriel Mongaras

A best-effort enumeration of the paper-review / explainer videos on these two
channels.

> ⚠️ **Read this first — accuracy & completeness.**
> YouTube and the channel-index sites (Class Central, Glasp, the creators' own
> sites) are **egress-blocked** in the environment this was built in, so I could
> not page through either channel's uploads tab or hit the YouTube API. Every
> entry was reconstructed from **web-search snippets**. Consequences:
> - **Titles are reliable; watch URLs are best-effort.** A few `watch?v=` IDs
>   conflicted between search passes (e.g. ViT, Tree of Thoughts, AlphaTensor had
>   two candidate IDs) — those are flagged. Treat IDs as "probably right, verify
>   before relying."
> - **This is NOT the complete catalog for Yannic.** Class Central alone indexes
>   **300+** of his videos; he posted 1–3 paper reviews/week in 2020–2021 plus
>   near-weekly `[ML News]`. The list below (~110 videos) is roughly **30%** of
>   his total — skewed toward his most-cited/flagship reviews, which index best.
> - **Gabriel's list (~27) is more complete (~70–80%)** since his catalog is much
>   smaller.
> - The single source that would close the gap is his channel's `/videos` tab,
>   which is blocked here. Canonical playlists: Yannic's "Papers Explained"
>   (`PL1v8zpldgH3pR7LPuidEZK68kS6AaU1y7`) and "ML News"
>   (`PL1v8zpldgH3rkWXpWM37sbKTfPfSJ6Y0C`); full index mirror:
>   <https://www.classcentral.com/institution/yannic-kilcher>.

---

# Yannic Kilcher — [@YannicKilcher](https://www.youtube.com/@YannicKilcher)

Channel ID `UCZHmQk67mSJgfCCTn7xBfew`. Organized by year. `*` = URL not captured (title confirmed via index, no clean watch ID).

## 2019–2021 (~50 captured; est. 20–30% of the window)

### Efficient / linear attention & Transformer variants
- Reformer: The Efficient Transformer — https://youtube.com/watch?v=i4H0kjxrias
- Linformer: Self-Attention with Linear Complexity — https://youtube.com/watch?v=-_2AF9Lhweo
- Longformer: The Long-Document Transformer — https://youtube.com/watch?v=_8KNb5iqblE
- Synthesizer: Rethinking Self-Attention — https://youtube.com/watch?v=q7QP_lfqnQM
- Big Bird: Transformers for Longer Sequences — https://youtube.com/watch?v=WVPE62Gk3EM
- Rethinking Attention with Performers — https://youtube.com/watch?v=xJrKIPwVwGM
- Nyströmformer: Approximating Self-Attention — https://youtube.com/watch?v=m-zrcmRd7E4
- Fastformer: Additive Attention Can Be All You Need — https://youtube.com/watch?v=qgUegkefocg
- FNet: Mixing Tokens with Fourier Transforms — https://youtube.com/watch?v=JJR3pBl78zw
- LambdaNetworks: Long-Range Interactions Without Attention — https://youtube.com/watch?v=3qxJ2WD8p4w
- Linear Transformers Are Secretly Fast Weight Memory Systems — https://youtube.com/watch?v=RSSVWpBak6s
- GShard: Scaling Giant Models with Conditional Computation — https://youtube.com/watch?v=1VdEw_mGjFk
- Switch Transformers: Scaling to Trillion Parameter Models — https://youtube.com/watch?v=iAR8LkkMMIM (2021)
- Attention Is All You Need *

### Vision / MLP architectures
- An Image is Worth 16x16 Words / ViT — https://youtube.com/watch?v=TrdevFK_am4 *(alt ID 8phM16htKbU seen elsewhere)*
- DETR: End-to-End Object Detection with Transformers *
- How I Read a Paper: Facebook's DETR — https://youtube.com/watch?v=Uumd2zOOz60
- TransGAN: Two Transformers Can Make One Strong GAN — https://youtube.com/watch?v=R5DiLFOMZrc
- Perceiver: General Perception with Iterative Attention — https://youtube.com/watch?v=P_xeshTnPZg
- MLP-Mixer: An all-MLP Architecture for Vision — https://youtube.com/watch?v=7K4Z8RqjWIk
- Pay Attention to MLPs / gMLP — https://youtube.com/watch?v=1932kS2Jq1M
- Object-Centric Learning with Slot Attention — https://youtube.com/watch?v=DYBmD88vpiA

### Self-supervised / representation learning
- BYOL: Bootstrap Your Own Latent — https://youtube.com/watch?v=YPfUiOMYOEE
- Big Self-Supervised Models / SimCLRv2 — https://youtube.com/watch?v=2lkUNDZld-4
- Supervised Contrastive Learning — https://youtube.com/watch?v=MpdbFLXOOIw
- Hopfield Networks is All You Need — https://youtube.com/watch?v=nv6oFDp6rNQ

### Generative / multimodal
- Image GPT: Generative Pretraining from Pixels — https://youtube.com/watch?v=YBlNQK0Ao6g
- OpenAI CLIP: Connecting Text and Images — https://youtube.com/watch?v=T9XSU0pKX2E (2021)
- DALL-E: Zero-Shot Text-to-Image Generation — https://youtube.com/watch?v=jMqLTPcA9CQ (2021)
- DDPM / Diffusion Models Beat GANs on Image Synthesis — https://youtube.com/watch?v=W-O7AZNzbzQ (2021)
- NeRF: Neural Radiance Fields — https://youtube.com/watch?v=CRlN-cYFxTk (2021)
- SIREN: Implicit Neural Representations with Periodic Activations *
- End-to-End Adversarial Text-to-Speech — https://youtube.com/watch?v=WTB2p4bqtXU
- [Classic] Generative Adversarial Networks — https://youtube.com/watch?v=eyxmSmjmNS0

### LLMs / NLP / knowledge
- GPT-3: Language Models are Few-Shot Learners — https://youtube.com/watch?v=SY5PvZrJhLE (2020)
- Language Models are Open Knowledge Graphs — https://youtube.com/watch?v=NAJOZTNkhlI
- Extracting Training Data from Large Language Models — https://youtube.com/watch?v=plK2WVdLTOY
- GPT-3 is doing Fuzzy Retrieval, not Reasoning (#Shorts) — https://youtube.com/watch?v=2QDNvz2QMco

### RL / world models / theory
- [Classic] Playing Atari with Deep Reinforcement Learning *
- Agent57: Outperforming the Atari Human Benchmark — https://youtube.com/watch?v=U3zmekzQ8WQ
- Dynamics-Aware Unsupervised Discovery of Skills — https://youtube.com/watch?v=HYEzHX6-fIA
- Dreamer v2: Mastering Atari with Discrete World Models — https://youtube.com/watch?v=o75ybZ-6Uu8
- Decision Transformer: RL via Sequence Modeling — https://youtube.com/watch?v=-buULmf7dec (2021)
- Reinforcement Learning with Augmented Data *
- GLOM: How to Represent Part-Whole Hierarchies (Hinton) — https://youtube.com/watch?v=cllFzkvrYmE (2021)
- Grokking: Generalization Beyond Overfitting — https://youtube.com/watch?v=dND-7llwrpw (2021)
- PonderNet: Learning to Ponder *
- Concept Learning with Energy-Based Models *
- AlphaFold 2 Explained — https://youtube.com/watch?v=B9PL__gVxLI (2020)
- Descending through a Crowded Valley (Optimizer Benchmarking) — https://youtube.com/watch?v=DiNzQP7kK-s

## 2022–2023 (~40 captured; est. 30–40% of the window)

### Paper reviews & author interviews
- ROME: Locating and Editing Factual Associations in GPT (+ Author Interview) — https://youtube.com/watch?v=_NMQyOu2HTo
- Transformer Memory as a Differentiable Search Index — https://youtube.com/watch?v=qlB0TPBQ7YY (+ author interview https://youtube.com/watch?v=C7mUYocWdG0)
- AlphaTensor by DeepMind Explained — https://youtube.com/watch?v=3N3Bl5AA5QU *(alt ID 8ILk4Wjo5rc seen elsewhere)*
- Competition-Level Code Generation with AlphaCode *
- Parti: Scaling Autoregressive Text-to-Image — https://youtube.com/watch?v=qS-iYnp00uc
- Video PreTraining (VPT) — https://youtube.com/watch?v=oz5yZc9ULAc
- GLIDE: Text-Guided Diffusion *
- BLIP: Bootstrapping Language-Image Pre-training — https://youtube.com/watch?v=X2k7n4FuI7c
- Neural Networks are Decision Trees — https://youtube.com/watch?v=_okxGdHM5b8
- Galactica: A Large Language Model for Science — https://youtube.com/watch?v=ZTs_mXwMCs8
- CICERO: AI that negotiates and cooperates — https://youtube.com/watch?v=ciNMc0Czmfc
- LAION-5B (with the authors) *
- HyperTransformer (w/ Author) — https://youtube.com/watch?v=D6osiiEoV0w
- Language Models as Zero-Shot Planners (+Author) — https://youtube.com/watch?v=OUCwujwE7bA
- LLaMA: Open and Efficient Foundation Language Models * (2023)
- Toolformer: LMs Can Teach Themselves to Use Tools * (2023)
- Tree of Thoughts: Deliberate Problem Solving — https://youtube.com/watch?v=lQII8J3wd5E *(alt ID ut5kp56wW_4 seen elsewhere)* (2023)
- RWKV: Reinventing RNNs for the Transformer Era * (2023)
- Retentive Network: A Successor to Transformer * (2023)
- Reinforced Self-Training (ReST) for Language Modeling * (2023)
- DeepFloyd IF (w/ Authors) — https://youtube.com/watch?v=UXdM7pjYZfs (2023)

### Commentary / events
- ChatGPT: This AI has a JAILBREAK?! — https://youtube.com/watch?v=0A8ljAkdFtg
- GPT-4chan: This is the worst AI ever — https://youtube.com/watch?v=efPrtcLdcdM
- The Man behind Stable Diffusion (Emad Mostaque interview) *
- GPT-4 is here! What we know so far — https://youtube.com/watch?v=2zW33LfffPc (2023)
- OpenAssistant – ChatGPT's Open Alternative — https://youtube.com/watch?v=64Izfm24FKA · RELEASED — https://youtube.com/watch?v=ddG2fM9i4Kk · Completed — https://youtube.com/watch?v=gqtmUHhaplo (2023)

### [ML News] episodes (sample — many more exist)
- Google's 540B PaLM & OpenAI's DALL-E 2 — https://youtube.com/watch?v=RJwPN4qNi_Y
- Text-to-Image models are taking over! (Imagen, DALL-E 2, Midjourney…) — https://youtube.com/watch?v=af6WPqvzjjk
- DeepMind's Flamingo | Locked-Image Tuning | MRKL — https://youtube.com/watch?v=smUHQndcmOY
- BLOOM: 176B Open-Source | No Language Left Behind — https://youtube.com/watch?v=W3mrgqtm5R4
- Stable Diffusion Takes Over! — https://youtube.com/watch?v=xbxe-x6wvRw
- OpenAI's Whisper | Meta Reads Brain Waves — https://youtube.com/watch?v=S-7r0-oysaU
- Multiplayer Stable Diffusion | Text-to-Video incoming — https://youtube.com/watch?v=TOo-HnjjuhU
- GPT-4 Rumors | AI Mind Reading | AI Theorem Proving — https://youtube.com/watch?v=r8wiBA3ZaQE
- LLaMA2 Released | LLMs for Robots — https://youtube.com/watch?v=xs-0cp1hSnY (2023)
- Geoff Hinton leaves Google | Google has NO MOAT — https://youtube.com/watch?v=cjs7QKJNVYM (2023)

## 2024–2026 (~18 captured)
- Mixtral of Experts — https://youtube.com/watch?v=mwO6v4BlgZQ (2024)
- KAN: Kolmogorov-Arnold Networks — https://youtube.com/watch?v=CkCijaXqAOM (2024)
- xLSTM: Extended Long Short-Term Memory — https://youtube.com/watch?v=0OaEv1a5jUM (2024)
- Leave No Context Behind: Infini-attention — https://youtube.com/watch?v=r_UBBfTPcF0 (2024)
- DeepSeekMath / GRPO Explained — https://youtube.com/watch?v=bAWV_yrqx4w (2024)
- Lumiere: A Space-Time Diffusion Model for Video * (2024)
- What a day in AI! (Sora, Gemini 1.5, V-JEPA) — https://youtube.com/watch?v=2TlIZktYCf4 (2024)
- [ML News] Jamba, CMD-R+, and other new models — https://youtube.com/watch?v=Kk8YhCpo1b8 (2024)
- [ML News] Devin exposed — https://youtube.com/watch?v=GtveKYXYo_0 (2024)
- [ML News] OpenAI in hot waters (GPT-4o, Ilya leaving…) — https://youtube.com/watch?v=5bPBbQyLI7E (2024)
- [ML News] Chips, Robots, and Models (April 2024) * (2024)
- Titans: Learning to Memorize at Test Time — https://youtube.com/watch?v=v67plFw1nMw (2025)
- On the Biology of a Large Language Model — Part 1 https://youtube.com/watch?v=mU3g2YPKlsA · Part 2 https://youtube.com/watch?v=V71AJoYAtBQ (2025)
- Context Rot: How Increasing Input Tokens Impacts LLM Performance — https://youtube.com/watch?v=hpC4qjWu_aY (2025)
- On the Theoretical Limitations of Embedding-Based Retrieval (Rant) — https://youtube.com/watch?v=zKohTkN0Fyk (2025)
- The Free Transformer — https://youtube.com/watch?v=Nao16-6l6dQ (2025)
- TiDAR: Think in Diffusion, Talk in Autoregression — https://youtube.com/watch?v=taCVT5vDAk0 (2025)

---

# Gabriel Mongaras — [@GabrielMongaras](https://www.youtube.com/@GabrielMongaras)

Channel `UCYUq87t77YNTG5m256fOXeQ`. ~27 captured, est. 70–80% complete. His focus
is recent attention/efficiency/architecture and diffusion papers; he's also an ML
researcher (author of the "2Mamba2Furious" / softmax-attention-as-RNN work).

## Attention / efficiency / architecture
- ViT (Vision Transformer) — https://youtube.com/watch?v=kxan5Tvui60
- FlashAttention (Theory + Triton) — https://youtube.com/watch?v=orKwx_FUyug
- Cached Transformers: Differentiable Memory Cache — https://youtube.com/watch?v=DAAcndZl19s
- Boundary Attention — https://youtube.com/watch?v=CEoOMDN9g2g
- CoPE: Contextual Position Encoding — https://youtube.com/watch?v=qcMsvU-wYZA (2024)
- DoRA: Weight-Decomposed Low-Rank Adaptation — https://youtube.com/watch?v=m7KQdGSr0Dg (2024)
- Leave No Context Behind: Infini-attention — https://youtube.com/watch?v=r_UBBfTPcF0 (2024)
- TimesFM: Decoder-only Foundation Model for Time-series — https://youtube.com/watch?v=YkzRP3xnMwc (2024)
- Native Sparse Attention / DeepSeek V3 — https://youtube.com/watch?v=zlJWoODgKrc (2025)
- MiniMax-01: Lightning Attention — https://youtube.com/watch?v=9a7Ddy8mL58 (2025)
- Soft MoE (From Sparse to Soft Mixtures of Experts) — https://youtube.com/watch?v=-IBJ1CRO9Zw
- On the Expressiveness of Softmax Attention (his own paper, TMLR) — https://youtube.com/watch?v=PN3nYBowSvM (2026)

## State-space / linear attention / recurrent
- Mamba: Selective State Spaces — https://youtube.com/watch?v=866SfiCHZ4o *(attribution to his channel unconfirmed — a separate pass found no Mamba video by him)*
- Titans: Learning to Memorize at Test Time — https://youtube.com/watch?v=lWgFuHy_m-c (2025)
- ATLAS — https://youtube.com/watch?v=cNfX1aRr9Hg (2025)
- RWKV-7 "Goose" — https://youtube.com/watch?v=Vz_ud4x0YDs (2025)
- Use Transformer Models To Create RWKV (Mamba) Models — https://youtube.com/watch?v=wUWMmpH3Vr8 (2025)
- Mamba-3: Improved Sequence Modeling — https://youtube.com/watch?v=kZwZ3521l9U (2025/26)
- Linear Attention: From Retrieval to Regression (Unifying Mamba, RWKV, Titans) — https://youtube.com/watch?v=RBHPoyxdDFk (2026)

## Diffusion / generative
- DiT / Diffusion Transformers (ViT, DiT, MMDiT) — https://youtube.com/watch?v=jNPmSjrxGtY
- DALL-E 3 — https://youtube.com/watch?v=2NmRJxaUwyE
- Unsupervised Discovery of Semantic Latent Directions in Diffusion — https://youtube.com/watch?v=Ow8kKv8ely8
- SAM (Segment Anything) — https://youtube.com/watch?v=X2b_BD_LgwU
- Stable Diffusion 3: Scaling Rectified Flow Transformers — https://youtube.com/watch?v=6XatajQ-ll0 (2024)
- Diffusion Models and Flow Matching — https://youtube.com/watch?v=lMNHTwFSGRY (2025)

## Alignment / prompting
- DPO: Direct Preference Optimization — https://youtube.com/watch?v=HCFTXTn1PHA
- Verbalized Sampling (improving LLM creativity) — https://youtube.com/watch?v=fXyj6lLy1fA (2025/26)

---

*Best-effort catalog assembled from web search under an egress-blocked
environment. To get a guaranteed-complete list, page through each channel's
`/videos` tab or query the YouTube Data API directly.*
