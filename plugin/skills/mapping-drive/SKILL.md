---
name: mapping-drive
description: The way in to talking with a driver, by voice, while MSS54HP CSL CONVERT /// TUNER ACW logs their BMW E46 M3 through the mapping_* tools — it sends the assistant to mapping_guide, which holds the current procedure (the log and what just happened, the whole run and the whole VE map, CO-WORK — the plan, the steps it marks and what it shows the driver — sessions, calibration, saving and syncing, observation runs). Use it whenever those tools are available and the person is driving, at a track, parked with the car connected, or reviewing a run just after — 「今トルク抜けたけど何？」「ログ開始して」「ログ止めて」「今どうなってる？」「プランは？」「メモして」「この値はいくつ？」「SMG をマニュアル化して」「保存して」「クラウドに上げて」「978 を開いて」「この変数は何？」 "what just happened?", "start the log", "why did it hesitate" — even when they do not name TUNER or the tools.
---
# TUNER DRIVE

会話の最初に `mapping_guide`（topic なし）を一度読み、何かをする前に、そのトピックを読んで従う。この Skill と食い違ったら、`mapping_guide` が新しい。

`mapping_*` は、画面の名前が TUNER ACW のアプリの道具。どのアプリの話か分からないときだけ、一度聞く。

`mapping_guide` が読めないときは、停車中に一度そう伝え、これだけを守る：

- 運転中は結論を先に、短く。運転中に画面を操作させない。踏む量や速度を指示しない。
- ログの停止は、復唱してはっきりした「はい」のあとだけ。VANOS のテストと測定を「止めて」には、読み返さずにすぐ `mapping_vanos_stop`。
- 書き込みと、新しいケーブルを選ぶことは、画面で人が行う。
- ドライバーがしたことを推測で決めない。分からなければ聞く。
