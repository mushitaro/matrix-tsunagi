# TSUNAGI///Matrix — Claude plugin

[English](README.md) | 日本語

<!-- readme: reviewed 0.13.0, english a291a8a9354e -->

BMW E46 M3 の TSUNAGI///M のツールを、Claude で使うためのプラグインです。お手元のファイル（DME の BIN、走行ログ、SMG II のファイル、DME のバックアップ、メーターの EEPROM）を Claude が読み、M のアプリと同じ計算を、お手元の PC で、無料で、サインインせずに行います。MOROMI を仕込んだ方は、一つの Matrix コネクタで、開いている ACW のアプリ（車を記録している TUNER ACW、車を読んでいる MONITORING ACW、机の上のメータを診ている MIGRATION ACW）を Claude と一緒に動かせます。アプリそのものは、どなたでもサインインせずに使えます。

## 使う

```bash
claude plugin marketplace add mushitaro/matrix-tsunagi
claude plugin install matrix-tsunagi@tsunagi
```

- **Claude Code：** 上の二つのコマンドのあと、Claude Code を起動し直します。パブリックのツールがこの PC で動くので、Node.js 18 以上と npm が要ります。
- **claude.ai**（Web、デスクトップのアプリ、スマホ）：Claude のアプリで **Customize → Plugins → Add marketplace** を開き、`mushitaro/matrix-tsunagi` を入れて **matrix-tsunagi** をインストールします。アカウントに入れたプラグインは Claude Code には降りてこないので、それぞれに入れます。
- 一つずつの手順（ご自分で入れるときも、AI に入れてもらうときも）：[INSTALL.ja.md](https://github.com/mushitaro/matrix-tsunagi/blob/main/INSTALL.ja.md)

| 部分 | 使える方 | Claude Code | claude.ai |
|---|---|---|---|
| パブリックのツール `matrix-mapping`、`matrix-migration` | どなたでも。サインイン不要 | 動く | 動かない（claude.ai は手元のサーバーを動かさない） |
| Matrix コネクタ `matrix-works` | MESH で MOROMI を仕込んでサインインした方 | 動く | 動く。スマホでも |
| MAINTENANCE WORKS のコネクタ `maintenance-works` | 店（Mainstay）の管理者に招かれたスタッフ | 動く | 動く |
| Skill `matrix-public`、`mapping-drive`、`monitoring-drive`、`migration-drive` | その Skill が入口になる部分を使う方 | 動く | 動く |

前の版からお使いの方へ：0.9.0 より前はコネクタが二つ（`tuner-works`、`monitoring-works`）、0.10.0 より前は `mapping-drive` の名前が `tuner-drive`、0.11.0 より前は Skill `e46-maintenance` と `maintenance-drive` も入っていました。claude.ai に残った写しは、そこで外すまで残ります。`matrix-works` がつながったら外してください。`migration_*` の道具は 0.13.0 でコネクタに加わりました。それより前につないだ方は、`matrix-works` を一度切ってつなぎ直すと、許可できます。

## AI と一緒に

- **パブリックのツール**（`matrix-mapping`、`matrix-migration`）：渡したファイルを AI が読み、計算します。この PC で動き、サインインは要りません。手順はサーバー（`about_matrix`）が持つので、npm に新しい版が出れば、プラグインを入れ直さなくても次の起動から新しくなります。
- **Matrix コネクタ**（`matrix-works`、`https://matrix-mcp.tsunagi.app/mcp/works`）：開いている ACW のアプリを、あなたの AI と一緒に動かします。[MESH](https://m3.tsunagi.app/mesh) で MOROMI を仕込んだ方のもので、M の土台（`tsunagi-m.pages.dev`）で一度サインインして許可します。ACW のアプリがいくつあってもコネクタは一つで、道具の名前の頭が分類です（`mapping_*`、`monitoring_*`、`migration_*`）。
- **MAINTENANCE WORKS のコネクタ**（`maintenance-works`、`https://matrix-mcp.tsunagi.app/mcp/maintenance/works`）：店のためのもので、AI が店の E46 /// MAINTENANCE の作業画面と一緒に働きます。スタッフは、店が招いたアカウントで M の土台にサインインし、その店について許可します。店の Skill は店のもので、このプラグインではなくコネクタから届きます。
- **Skill**：入口だけです。手順はサーバー（`about_matrix` の `howToUse`、`mapping_guide`、`monitoring_guide`、`migration_guide`）が持つので、ツールと一緒に新しくなります。コネクタはつなぎ直すだけで、パブリックのツールは次の起動で。
- MOROMI について：[MESH](https://m3.tsunagi.app/mesh)。一回限りのお支払いで、自動更新はありません。

## できること

### パブリックのツール（お手元のファイルで）

- **MAPPING：** MSS54HP の BIN を読む（`read_bin`）。走行ログを読み、サンプルが使われなかった理由を全部言う（`read_log`）。Testo のログから VE マップを補正する（`propose_ve`）。rf_korr の表を出す（`propose_rfkorr`。試験中で、値だけ）。SMG II のファイルの正体を言い、お手持ちの XDF で較正を解読し、二つを比べる（`smg2_image`、`smg2_read`、`smg2_compare`）。
- **MIGRATION（読むだけ）：** DME のバックアップ（`boot_backup`、`boot_compare`）と、メーターの M35080 EEPROM のバックアップ（`m35080_read`、`m35080_compare`）。
- 両方に `about_matrix`：何ができるか、どう使うか。

### TUNER ACW（`mapping_*`、Matrix コネクタ）

運転中の手順（`mapping_guide`）と状態。その端末で選んであるケーブルへのつなぎ直しと切断、MONITORING ACW への切り替え。ある瞬間の前後のログ、走行の全体、VE マップの全体。ログの開始・停止・印。画面の切り替え。セッションの CO-WORK の記録（計画とその手順、運転する方に画面が見せるもの、運転する方の言葉、所見、質問と答え）。保存したセッションの一覧・開く・始める・写す、保存していない変更を捨てる。観察ランのための RAM の検索。開いている BIN のキャリブレーションを、値の意味の根拠つきで読み、知られたレシピと比べる。CALIBRATION タブに変更を置く、SAVE、クラウドへの送信と取り込み。変更、SAVE、クラウドは、あなたが声で確かめたときだけです。

### MONITORING ACW（`monitoring_*`、Matrix コネクタ）

開いているタブが名乗る道具と、`monitoring_guide`。状態、故障の記録、各モジュールに何を送れるか（送れない理由も）、あなたが任せた調査とその CO-WORK の記録（任されたこと、読む計画、所見、質問、あなたの言葉）、ある瞬間と PROBE のラン、確かめの台帳、画面とそこに出す手順、記録、SAVE と SYNC。車を読むのは、タブのゲートを通してです。

### MIGRATION ACW（`migration_*`、Matrix コネクタ）

机の上のメータのためのものです。E46 M35080 /// MIGRATION を TEST モードで使います。開いているタブが名乗る道具と、`migration_guide`。状態、その個体が自分について言うこと、故障の記録・入力・アナログの値、時間を追って見張る値、調査の記録（症状、計画とその手順、あなたが見たこと・測ったこと、所見）、ランプ・針を動かす、止める、いま何ができるか（`migration_capabilities`）。答えに VIN は出ません。車に付いたままのメータは MONITORING です。

### MAINTENANCE WORKS（`maintenance_*`、店のため）

店の作業画面が名乗る道具。店の車を探す、開いている車、記録と計画、提案、検査と入庫時の所見、読み取りの決まりの下書き、画面、人へのメモ、部品の情報と見積もり、仕入れの提案、公開の下見、停車中の車に人の言葉で仕事を送り、それを止める。`maintenance_guide` と `maintenance_capabilities` は、画面が眠っていても答えます。確定、販売、預かった車の返却、掲載は、人の言葉があるときだけです。

## 安全

- **ECU への書き込みとフラッシュは、人がアプリの画面で行います。** このプラグインのどの部分にも、そのツールはありません。
- **新しいケーブルを許可するのは、画面の人だけです。** コネクタでは、画面で一度許可したケーブルへのつなぎ直しと切断、ACW のアプリどうしの切り替えを、あなたが声で頼めば AI がします。
- **停車中の車に送る仕事**（故障の消去、作動テスト、手順など）は、AI が読み返し、あなたが「いいよ」と言ってからだけです。走行中、AI は読むだけです。止めるのは誰でも、いつでもできます。
- **机の上のメータ：** AI はいつでも読みます。ランプ・針を動かすのは、あなたがアプリの画面で ON THE BENCH を確かめ、AI が何をするかを読み返し、あなたが「いいよ」と言ってからだけです。止めることは断りません。チップへの書き込み、新しいケーブルの許可、ON THE BENCH の確認の道具はありません。
- **MIGRATION は読むだけで、** VIN と DME の識別情報を出力しません。ツールが返したものは、Claude との会話に入るからです。
- **MAINTENANCE WORKS：** 権利、版、署名は画面の人のものです。何も消さず、それらの名のツールを中継が断ります。

## 仕組み

- Matrix は自分では計算しません。パブリックのツールは M のアプリ自身のコードで、npm の [`matrix-tsunagi`](https://www.npmjs.com/package/matrix-tsunagi) として出ています。プラグインは起動のたびに一番新しい版を使います。コネクタは `matrix-mcp.tsunagi.app` の中継につながり、中継が呼び出しをアプリの開いているタブ（店なら作業画面）に渡します。
- Skill が持つのは、サーバーが読めないときのための少しの決まりだけで、手順はサーバーにあります。
- プラグインを直す方へ（手元のサーバーの起動のしかた、何がどこにあるか、直すときの手順）：[docs/plugin.md](https://github.com/mushitaro/matrix-tsunagi/blob/main/docs/plugin.md)。パッケージの開発とリリースは、リポジトリの [README](https://github.com/mushitaro/matrix-tsunagi/blob/main/README.ja.md) にあります。

## プライバシー

- **パブリックのツール：** 渡された場所からファイルを読み、この PC で計算し、その中身をどこにも送りません。起動のたびに、プラグインが npm のレジストリに `matrix-tsunagi` の一番新しい版を訊きます。そこにお手元のファイルは入りません。
- **Matrix コネクタ：** 呼び出しと答えは中継のメモリを通ってあなたの開いているタブへ届き、その中身は何も保存しません。サインインと許可は M の土台で行います。
- **MAINTENANCE WORKS：** AI は、店が見せると決めたものを読みます。VIN、ナンバー、人の名前と連絡先、店の費用も含みます。サインインの情報と鍵は読みません。
- ツールが返したものは、Claude との会話に入ります。
- [プライバシーポリシー §11（Matrix）](https://m3.tsunagi.app/privacy-policy#matrix)

## ライセンスとクレジット

MIT、© TSUNAGI。npm のパッケージが束ねているものと、それが誰のものかは [THIRD-PARTY-NOTICES.md](https://github.com/mushitaro/matrix-tsunagi/blob/main/THIRD-PARTY-NOTICES.md) にあります。XDF の定義は MS4X Dev Team のもので、このプラグインには入っていません。
