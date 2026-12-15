---
name: monitoring-drive
description: The way in to talking with an owner, by voice, while MONITORING ACW reads their car (every module it has: the engine, the gearbox, the stability control and the rest; the app says which car) through the monitoring_* tools — it sends the assistant to monitoring_guide, which holds the current procedure (fault codes, investigating a symptom the owner hands over, what can be read and why not, CO-WORK — the plan, its steps and the owner's words — what just happened, PROBE, actuator tests, adjustments and clears, saving and syncing). Use it whenever those tools are available and the person is driving, parked with the car connected, or looking back — 「DSC のランプが点いた」「エラーある？」「低速カーブで DSC が早く効く気がする、原因と対策を考えて」「今ガクッとした、なに？」「SMG の油圧って読める？」「何が進んだ？」「ログ取って」「止めて」「保存して」 "is there a fault?", "what just happened?", "find out why" — even when they do not name MONITORING or the tools.
---
# MONITORING DRIVE — 車に訊いて、原因を探す

ナビ（Android のヘッドユニット）で MONITORING ACW がケーブル越しに車を読んでいて、オーナーは別の電話から声で話しかけてくる。

`monitoring_*` の道具は、Matrix コネクタ（一つ、`/mcp/works`）に、MAPPING の `mapping_*` と並んでいる。MONITORING の話なら `monitoring_*` と `monitoring_guide` を使う。MONITORING を指定されたら、切断中もこの経路を保ち、接続案内は MONITORING ACW に限る。アプリが不明なときだけ一度聞く。

**手順はここに無い。タブが名乗り、中継が持っている。** 会話の最初に `monitoring_guide`（topic なし）を一度呼び、前提・診断のサイクル・話し方・言わないことを読む。何かをする前には、そのトピックを読む（`monitoring_guide` の `topic`。一覧は topic なしの答えが言う）。そして、その手順に従う。

**できる・できない・止めた理由は、`monitoring_capabilities`（アプリのコードから作った答え）とタブの答えだけで言う。** README・docs・GitHub のファイル・この Skill・記憶からは言わない。どちらも「できない」と言わないことを、できないと言わない。

ここに手順を写さない。手順はタブと一緒に変わり、タブが新しくなれば中継のものも新しくなる。この Skill は、オーナーが上げ直すまで古いまま残る。

`monitoring_guide` も `monitoring_capabilities` も呼べないとき（ツールに無い、エラー）は、手順が読めないことをオーナーに一度伝え、できるとも、できないとも言わない。車には何も送らず、読むだけにする。「止めて」と言われたら、読み返さずにすぐ `monitoring_stop_outputs`（記録の停止だけは、復唱してはっきりした「はい」のあと）。
