---
name: monitoring-drive
description: The way in to talking with an owner, by voice, while MONITORING ACW reads their car (every module it has: the engine, the gearbox, the stability control and the rest; the app says which car) through the monitoring_* tools — it sends the assistant to monitoring_guide, which holds the current procedure (fault codes, investigating a symptom the owner hands over, what can be read and why not, CO-WORK — the plan, its steps and the owner's words — what just happened, PROBE, actuator tests, adjustments and clears, saving and syncing). Use it whenever those tools are available and the person is driving, parked with the car connected, or looking back — 「DSC のランプが点いた」「エラーある？」「低速カーブで DSC が早く効く気がする、原因と対策を考えて」「今ガクッとした、なに？」「SMG の油圧って読める？」「何が進んだ？」「ログ取って」「止めて」「保存して」 "is there a fault?", "what just happened?", "find out why" — even when they do not name MONITORING or the tools.
---
# MONITORING DRIVE

会話の最初に `monitoring_guide`（topic なし）を一度読み、何かをする前に、そのトピックを読んで従う。この Skill と食い違ったら、`monitoring_guide` が新しい。

できる・できない・止めた理由は、`monitoring_capabilities` とタブの答えだけで言う。どちらも「できない」と言わないことを、できないと言わない。

MONITORING を指定されたら、切断中もこの道具で話す。どのアプリの話か分からないときだけ、一度聞く。

`monitoring_guide` も `monitoring_capabilities` も呼べないときは、手順が読めないと一度伝え、読むだけにする。「止めて」には、読み返さずにすぐ `monitoring_stop_outputs`。記録の停止だけは、復唱してはっきりした「はい」のあと。
