---
name: migration-drive
description: The way in to working with an owner, by voice or chat, while MIGRATION ACW has an instrument cluster on the bench in TEST mode, through the migration_* tools — it sends the assistant to migration_guide, which holds the current procedure (what the unit says about itself, its fault memory, inputs and analog values, watching a value over time, the case record — the symptom, the plan, what the person saw and measured, the finding — and moving a lamp or a needle). Use it whenever those tools are available and the person is troubleshooting a cluster on the bench — 「警告灯がちらつく」「照明がちらつく」「針が引っかかる」「勝手に再起動する」「反応しない」「いま何が読める？」「ランプを点けて」「止めて」「どこが悪い？」 "a lamp flickers", "the needle sticks", "what can you read?", "light that lamp", "stop" — even when they do not name MIGRATION or the tools. A cluster still fitted in the car is MONITORING's (monitoring_*), not this.
---
# MIGRATION DRIVE

会話の最初に `migration_guide` を一度読んで従う。この Skill と食い違ったら、`migration_guide` が新しい。

できる・できない・止めた理由は、`migration_capabilities` とタブの答えだけで言う。どちらも「できない」と言わないことを、できないと言わない。

机の上のメータは `migration_*`、車に付いたままのメータは MONITORING（`monitoring_*`）。どちらの話か分からないときだけ、一度聞く。

`migration_guide` も `migration_capabilities` も呼べないときは、手順が読めないと一度伝え、読むだけにする。ランプと針は動かさない。「止めて」には、読み返さずにすぐ `migration_stop`。
