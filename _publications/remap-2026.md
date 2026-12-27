---
title: "ReMAP: Restoring the Perceptual Cycle with Reasoning-Time Latent Visual Memory"
date: 2026-10-04
submission_date: 2026-10-04
short: "ReMAP"
fold_focus: 9
selected: true
order: 1
role: "Co-first author"
status: accepted
venue: "ICLR 2027 Poster"
cover: /assets/images/publications/remap-2026.png
authors:
  - "Hao Jiang*"
  - "Zhanyu Guo*"
  - "Chenwei Wu"
  - "Yichen Guo"
  - "Qizhe Zhang"
  - "Junchi Yao"
  - "Jixian Wu"
  - "Jinhao You"
  - "Kai Tang"
  - "Jiajun Cao"
  - "Tinghao Wang"
  - "Mengyu Wang"
  - "Leo Anthony Celi"
  - "Shanghang Zhang"
abstract: >-
  ReMAP restores visual grounding during long multimodal reasoning with two
  complementary latent memories: a static question-conditioned Global memory
  and a dynamic Local memory selected according to the current reasoning state.
  A reinforcement-learning access policy decides when to continue reasoning or
  retrieve visual evidence. ReMAP outperforms prior visual-memory methods on all
  four multi-image benchmarks, exceeds prior results on MuirBench and MIMIC by
  8.38 and 14.84 points, and reduces visual tokens by 51.0–76.8% on shared
  benchmarks.
links:
  arXiv: https://arxiv.org/abs/2610.05097
  PDF: https://arxiv.org/pdf/2610.05097
  Code: https://github.com/Haohaha-11/ReMAP
abstract_zh: '多模态推理越长，越容易脱离图像。ReMAP 用两种互补的潜在记忆把视觉信息找回来：Global 记忆由问题决定，保持不变；Local 记忆随当前推理状态动态选取。访问策略用强化学习训练，决定何时继续推理、何时回看图像。ReMAP 在全部 4 个多图基准上超过已有视觉记忆方法，在 MuirBench 和 MIMIC 上比此前最好结果高 8.38 和 14.84 个百分点，在共同基准上减少 51.0–76.8% 的视觉 token。'
tldr: 'Long multimodal reasoning drifts away from the image. ReMAP adds a global and a local latent visual memory and learns when to look back. It beats prior visual-memory methods on all four multi-image benchmarks.'
tldr_zh: '多模态推理越长，越容易脱离图像。ReMAP 加入全局和局部两种潜在视觉记忆，并学会何时回看，在全部 4 个多图基准上超过已有视觉记忆方法。'
---
