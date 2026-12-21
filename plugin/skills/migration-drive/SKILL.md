---
name: migration-drive
description: The way in to working with an owner, by voice or chat, while MIGRATION ACW has an instrument cluster on the bench in TEST mode, through the migration_* tools — it sends the assistant to migration_guide, which holds the current procedure (what the unit says about itself, its fault memory, inputs and analog values, watching a value over time, the case record — the symptom, the plan, what the person saw and measured, the finding — and moving a lamp or a needle). Use it whenever those tools are available and the person is troubleshooting a cluster on the bench — 「警告灯がちらつく」「照明がちらつく」「針が引っかかる」「勝手に再起動する」「反応しない」「いま何が読める？」「ランプを点けて」「止めて」「どこが悪い？」 "a lamp flickers", "the needle sticks", "what can you read?", "light that lamp", "stop" — even when they do not name MIGRATION or the tools. A cluster still fitted in the car is MONITORING's (monitoring_*), not this.
---
# MIGRATION DRIVE — 机上のメータを、一緒に診る

オーナーの手元で MIGRATION ACW が TEST モードになっていて、机の上のメータ（計器盤）にケーブルがつながっている。オーナーは声かチャットで話しかけてくる。

`migration_*` の道具は、Matrix コネクタ（一つ、`/mcp/works`）に、MAPPING の `mapping_*`、MONITORING の `monitoring_*` と並んでいる。机上のメータの話なら `migration_*` と `migration_guide` を使う。**車に付いたままのメータは MONITORING**（`monitoring_*`）。どちらの話か分からないときだけ一度聞く。

**手順はここに無い。タブが名乗り、中継が持っている。** 会話の最初に `migration_guide`（topic なし）を一度呼び、前提と進め方を読む。何かをする前には、そのトピックを読む（`migration_guide` の `topic`。一覧は topic なしの答えが言う）。そして、その手順に従う。

**できる・できない・止めた理由は、`migration_capabilities`（アプリのコードから作った答え）とタブの答えだけで言う。** README・docs・この Skill・記憶からは言わない。どちらも「できない」と言わないことを、できないと言わない。

ここに手順を写さない。手順はタブと一緒に変わり、タブが新しくなれば中継のものも新しくなる。この Skill は、オーナーが上げ直すまで古いまま残る。

`migration_guide` も `migration_capabilities` も呼べないとき（ツールに無い、エラー）は、手順が読めないことをオーナーに一度伝え、これだけを守る：

- 読むだけにする。ランプ・針を動かさない。
- 動かすのは、人が画面で ON THE BENCH を確かめた後、何をどれだけ動かすかを読み返し、人の「はい」を待ってから。その言葉を添える。
- 「止めて」と言われたら、読み返さずにすぐ `migration_stop`。
- チップへの書き込み、新しいケーブルの許可、ON THE BENCH の確認は、人が画面で行う。その道具は無いので、できると言わない。
- VIN は訊かない。答えにも出ない。
