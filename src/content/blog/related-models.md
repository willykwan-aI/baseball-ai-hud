---
title: 棒球動作分析有哪些模型與工具可以參考？
description: 盤點 agent skills 生態系與近期研究：為什麼找不到「棒球影片力學分析」專用 skill，以及哪些做法值得借鏡。
pubDate: 2026-11-29
tags: [研究, 工具]
---

我們在建置這個工具時，也找過有沒有現成的模型或 agent skill 可以直接做「投球／打擊影片分析」。結論是：**沒有一個可直接安裝、且專注於棒球影片力學的 skill**；比較相關的是研究原型與商業產品。

## Agent skills 生態系

搜尋 `baseball` 出現的技能多半是戰績、球員資料或夢幻棒球，例如 `pika-labs/pika-plugins@baseball-trend`（約 1.7K 安裝）。搜尋 `biomechanics` 會出現 `kinemotioninc/kinemotion@biomechanics-validation`、`davidesilver/sc-coach-skills@biomechanics-movement-screen` 等，但安裝數只有十幾次，且是通用動作／復健框架，不是棒球專用。以可信度門檻來看，目前不建議直接依賴這些技能。

## 值得借鏡的研究與專案

- **Biomech Emcee**（Ajishpradeep/biomech-emcee）：以 WebMCP 讓人與 AI 操作同一個生物力學工作階段，棒球投球是唯一實作的參考流程。它對肘力矩、球速、受傷風險等請求回傳「結構性拒絕」，這點與本工具的量測邊界一致。
- **icSPORTS 2026**：用 YOLOv8 估計六個投球階段，再把 2D 骨架與熟練選手做 DTW 對齊，將相位偏差交給 LLM 產生「主要修正點＋原因＋改善方法」，適切性約 0.838。
- **KIPS 2026**：YOLOv8n-Pose 提取關節後用 Conv1D 分類，投手 96.50%、打者 94.09% 的姿勢相似度驗證準確率；研究也指出 MediaPipe 在遮蔽關節與幀間噪訊上的限制。
- **CVPR 2026 Workshop**：以 DreamPose3D 從轉播畫面回復 18 項力學指標，多數與專業追蹤系統誤差小於 1°，並用於傷害風險初篩（AUC 約 0.81）。

## 對本站的意義

本工具選擇的是「本機處理、不上傳、MediaPipe 2D 角度＋規則式建議」這條路線，代價是無法量測球速與力矩。若未來要升級，最務實的方向是加入**投球相位偵測＋DTW 比較**，或在瀏覽器裡跑 ONNX 姿態模型；兩者都會增加運算與模型體積，需要另外評估。
