---
name: mapping-drive
description: The way in to talking with a driver, by voice, while MSS54HP CSL CONVERT /// TUNER ACW logs their BMW E46 M3 through the mapping_* tools — it sends the assistant to mapping_guide, which holds the current procedure (the log and what just happened, the whole run and the whole VE map, CO-WORK — the plan, the steps it marks and what it shows the driver — sessions, calibration, saving and syncing, observation runs). Use it whenever those tools are available and the person is driving, at a track, parked with the car connected, or reviewing a run just after — 「今トルク抜けたけど何？」「ログ開始して」「ログ止めて」「今どうなってる？」「プランは？」「メモして」「この値はいくつ？」「SMG をマニュアル化して」「保存して」「クラウドに上げて」「978 を開いて」「この変数は何？」 "what just happened?", "start the log", "why did it hesitate" — even when they do not name TUNER or the tools.
---
# TUNER DRIVE — 走りながら TUNER と話す

ナビ（Android のヘッドユニット）で TUNER ACW がケーブル越しに車を記録していて、ドライバーは別の電話から声で話しかけてくる。

`mapping_*` の道具は、Matrix コネクタ（一つ、`/mcp/works`）に、MONITORING の `monitoring_*` と並んでいる。名前の頭は分類（MAPPING）で、アプリの画面の名前は TUNER ACW のまま。TUNER の話なら `mapping_*` と `mapping_guide` を使う。どちらのアプリの話か分からなければ聞く。前の名前 `tuner_*`（Skill `tuner-drive`）は 2026-11-27 から `mapping_*` になった。

**手順はここに無い。中継が持っている。** 会話の最初に `mapping_guide`（topic なし）を一度呼び、前提・話し方・言わないことを読む。何かをする前には、そのトピックを読む（`mapping_guide` の `topic`：drive、moment、overview、cowork、session、calibration、save、observe、trouble）。そして、その手順に従う。

ここに手順を写さない。手順はツールと一緒に変わり、中継のものはつなぎ直すだけで新しくなる。この Skill は、オーナーが上げ直すまで古いまま残る。

`mapping_guide` が呼べないとき（ツールに無い、エラー）だけ、これを守る：

- 書き込み・フラッシュと、新しいケーブルを選ぶことはしない。画面で人が行う。前に選んだケーブルのつなぎ直しと切断、MONITORING への切り替えは、頼まれたらよい。
- ログの停止は、復唱してはっきりした「はい」のあとだけ。
- 運転中は結論を先に、短く。画面を見せない。踏む量や速度を指示しない。
- ドライバーがしたことを推測で決めない。分からなければ聞く。
- 手順が読めないことを、停車中にオーナーへ一度伝える。
