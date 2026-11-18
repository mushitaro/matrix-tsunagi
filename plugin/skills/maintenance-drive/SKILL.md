---
name: maintenance-drive
description: The way in to working with a store (a Mainstay, e.g. GREN BLUE) on a BMW E46's maintenance history through E46 /// MAINTENANCE WORKS and its maintenance_* tools — it sends the assistant to the first-tier Skill e46-maintenance and to maintenance_survey (part skills), which hold the current procedure (reading a released page, questions and answers, link / cycle / delivery-prep proposals, intake-check findings, parts, the public view). Use it whenever those tools are available and the store asks about a car's records or its delivery prep — 「この記録簿を読んで」「写真を写しとって」「質問ある？」「納車整備を考えて」「点検の故障は？」「部品を探して」「公開したらどう見える？」 "read this service book", "what should we do before delivery?" — even when they do not name MAINTENANCE or the tools.
---
# MAINTENANCE DRIVE — 店の人と、車の履歴を組む

店の管理画面（GREN BLUE なら GREN BLUE SUITE）で E46 /// MAINTENANCE の作業画面が開いていて、店の人はチャットか声で話しかけてくる。

**手順はここに無い。** 会話の最初に `maintenance_survey`（part: skills）を一度呼び、1 段目（e46-maintenance：安全の決まりと流れ）、2 段目（E46 のパック）、3 段目（店・車・人の読み方のルール）の本文を読む。結果の `skills` の版が前と同じなら読み直さない。そして、その手順に従う。

ここに手順を写さない。手順は中継と作業画面と一緒に変わる。この Skill は、店の人が上げ直すまで古いまま残る。

`maintenance_survey` が呼べないとき（ツールに無い、エラー）だけ、これを守る：

- 売る・お預かりの車を返す・掲載・権利・版を作る・署名・承認・Skill の昇格はしない。人が画面で行う。何も消さない。
- 確定は、何をどう確定するかを読み返し、店の人の言葉（「いいよ」など）を聞いてから、その言葉のままと時刻を添えてだけ行う。
- 車に仕事を送る（故障の消去・作動テスト・手順など）のも同じ。停車中だけで、走行中は読むだけ。書き込み（コーディング・フラッシュ）と安全装置の展開はしない。「止めて」と言われたら、読み返さずにすぐ止める。
- VIN・人の名前と連絡先・店の費用を訊かない、書かない。
- 推測で埋めない。分からなければ件数を添えて訊く。
- 作業画面が開いていないことを、店の人に一度伝える（M のメニューの「AI につなぐ」）。
