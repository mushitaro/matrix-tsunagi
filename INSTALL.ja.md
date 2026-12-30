# TSUNAGI///Matrix を入れる

[English](INSTALL.md) | 日本語

このページは、オーナーからこのリポジトリを渡された AI アシスタントと、それを横で読むオーナーのためのものです。どのクライアントに何を入れるか、入れる前にオーナーに何を確かめるか、入ったことをどう確かめるかを書いています。

## 入るもの

TSUNAGI///Matrix は、BMW E46 M3 のための TSUNAGI///M の道具を、AI アシスタントから使えるようにしたものです。M のアプリそのものは、ACW 版（AGENTS Co-WORKS）も含めて、どなたでもサインインせずに使えます。このページは AI の側の話です。中身は二つです。

| 部分 | すること | 使える方 | サインイン |
|---|---|---|---|
| **パブリック** | オーナーご自身のファイル（MSS54HP の DME のイメージ、走行ログ、SMG II のイメージ、DME のバックアップ、メーターの M35080 のダンプ）を読み、M のツールと同じ計算をします。車もケーブルも要りません | どなたでも | 要りません |
| **Matrix コネクタ**（ACW） | オーナーが開いている ACW 版のための、一つのコネクタ（`/mcp/works`）です。道具の名前はアプリごとに付いています。オーナーが開いている MSS54HP CSL CONVERT /// TUNER の ACW 版を動かします（`mapping_*`）：状態、ある瞬間の前後のログ、走行の全体と VE マップの全体、ログの開始と停止、セッションの CO-WORK の記録（計画とその手順、画面が運転する方に見せるもの、運転する方の言葉、机と分け合う所見と質問）、観察ラン、保存したセッションを開く、開いている BIN の較正を知られたレシピ（SMG からマニュアルほか）と読む、変更を置く、セッションを保存してクラウドへ送る・クラウドから戻す。オーナーが開いている E46M3 /// MONITORING の ACW 版も動かします（`monitoring_*`）：故障の記録、各モジュールに何を送れるかと送れない理由、オーナーが任せた調査とその CO-WORK の記録、ある瞬間と PROBE のラン、記録・保存・送信、オーナーの表が AI に開いたジョブ（停車中に、オーナーの「いいよ」のあと）、いま何ができるか（`monitoring_capabilities`）。オーナーが TEST モードで開いている E46 M35080 /// MIGRATION の ACW 版も動かします（`migration_*`）。机の上のメータのためのものです：その個体が自分について言うこと、故障の記録と入力、時間を追って見張る値、調査の記録（症状、計画、オーナーが見たこと・測ったこと、所見）、ランプ・針を動かす（オーナーが画面で ON THE BENCH を確かめて「いいよ」と言ったあと）、いま何ができるか（`migration_capabilities`） | [MESH](https://m3.tsunagi.app/mesh) で MOROMI を仕込んでサインインした方 | オーナーが M の土台（`tsunagi-m.pages.dev`）でサインインして許可します |

どちらの部分にも Skill が付いています：`matrix-public`、`mapping-drive`、`monitoring-drive`、`migration-drive`。Skill は入口だけです。手順そのものはサーバー（`about_matrix` の `howToUse`、`mapping_guide`、`monitoring_guide`、`migration_guide`）が持ち、道具と一緒に新しくなります。コネクタはつなぎ直したとき、パブリックの道具はリリースのあとの次の起動で新しくなるので、プラグインを入れ直す必要はありません。

ここにあるものは、どれも車に書き込まず、フラッシュもしません。新しいケーブルを許可するのは、アプリの画面の人だけです。コネクタでは、画面で一度許可したケーブルへのつなぎ直しと、オーナーの表が AI に開いた仕事を AI がします。その仕事は、停車中に、AI が読み返してオーナーの「いいよ」を聞いてからです。MONITORING でいま何ができるか、なぜ止まったかは、`monitoring_capabilities` がアプリのコードから答えます。机の上のメータは、AI がいつでも読みます。ランプ・針を動かすのは、オーナーがアプリの画面で ON THE BENCH を確かめ、AI の読み返しを聞いて「いいよ」と言ってからだけです。チップへの書き込みと ON THE BENCH の確認は画面に残り、どちらの道具もありません。

## AI へ：何かを変える前に

1. **自分がどのクライアントで動いているかを確かめてください。** このページは Claude Code と ChatGPT を扱います。それ以外は [そのほかのクライアント](#そのほかのクライアント) を見てください。
2. **入れる前、設定を変える前に、オーナーに確かめてください。** 何を、どこに足すかを言ってください。
3. **パスワード、トークン、サインインのコードを求めたり、読んだり、入力したりしないでください。** サインインは、オーナーがご自分のブラウザで M の土台に行います。サインインが要る手順に来たら、止まって、どこを押せばよいかをオーナーに伝えてください。
4. **このページにない URL やコマンドは使わないでください。**

## Claude

Claude には入れる場所が二つあります。届くアプリが違うからです。

| 場所 | 届く先 | 入れ方 |
|---|---|---|
| **この PC** | この PC の Claude Code | AI が入れられます（下） |
| **オーナーの Claude のアカウント** | Web の claude.ai、スマホのアプリ、デスクトップのアプリ | オーナーが Claude のアプリで一度だけ行います |

アカウントに入れたプラグインは Claude Code には降りてきません（2026-10-20 に確かめました）。Claude Code にはそれだけで入れます。

### この PC に（Claude Code）

パブリックの道具がこの PC で、オーナーのファイルを読んで動くので、Node.js 18 以上と npm が要ります。

```bash
claude plugin marketplace add mushitaro/matrix-tsunagi
claude plugin install matrix-tsunagi@tsunagi
```

DME の BIN を読むには、ファイルがもう一つ、一度だけ要ります。karter16 さんの較正の定義 `CSL_0401_Karter16_v3_6_publish.xdf` です。パッケージには入っておらず、AI も代わりに取得しません。オーナーが[作者のリポジトリ](https://github.com/karter16/CSL_0401_Binary_Disassembly_Notes/tree/master/XDF)からダウンロードし（そこでファイルを開き、「Download raw file」）、保存した場所を言えば、AI がそれを `set_definition` に渡します。版が上がっても、この PC に残ります。無くても、ほかのパブリックの道具は動き、要る道具はそう答えます。

そのあと Claude Code を起動し直し、`/mcp` を開きます。

- `matrix-mapping` と `matrix-migration` が **Connected** になっています。これがパブリックの道具です。オーナーが言った場所のファイルを読み、どこにも何も送りません。
- `matrix-works` は認証を求めます。これが一つの Matrix コネクタで、TUNER ACW（`mapping_*`）、MONITORING ACW（`monitoring_*`）、MIGRATION ACW（`migration_*`）をまとめて扱います。そこでサインインするのは MOROMI を仕込んだオーナーだけで、開くブラウザで一度だけです。それ以外の方はそのままで構いません。アプリはこれが無くても動きます。

### オーナーの Claude のアカウントに（一度だけ）

オーナーが Claude のアプリ（Web かデスクトップ）で行います：**Customize → Plugins → Add marketplace** を開き、`mushitaro/matrix-tsunagi` を入れて **matrix-tsunagi** をインストールします。Matrix コネクタを使うときは、プラグインの **Connectors** タブで `matrix-works` をつなぎます。M の土台に一度サインインすれば、すべての ACW のアプリに届きます。

- これで、コネクタの道具とその Skill が、スマホも含めた Claude のアプリに入ります。
- パブリックの道具は Claude のアプリそのものの中では動きません。PC の上で、そこにあるファイルを読んで動きます。スマホでは、コネクタが動きます。
- オーナーがコネクタを URL で足していたときは、そのまま残してください。claude.ai はそれをプラグインのコネクタとして使い、名前もそのまま残します（2026-12-18 に確かめました。`matrix-works` が、オーナーの付けた名前で出ました）。
- 2026-11-18 まで、コネクタは `tuner-works` と `monitoring-works` の二つでした（または `/mcp/mapping/works` と `/mcp/monitoring/works` で終わる URL）。プラグインを更新しても、アカウントのコネクタの一覧からは消えません。`matrix-works` がつながったら、その二つを手で外してください。新しいコネクタが、その道具を全部持っています。
- アプリがコネクタに加わる前に許可した接続は、オーナーが M の土台で新しいアプリを許可するまで、そのアプリに届きません（`migration_*` の道具は 2026-12-21 に加わりました）。道具は先に一覧に出ていることがあり、呼ぶと許可を求めます。Claude の文書には、そのとき Claude が会話の中でオーナーに許可を求めるとありますが、実機ではまだ確かめていません。何も聞かれないとき、道具が見当たらないときは、`matrix-works` を一度切ってつなぎ直します。その間も、ほかの道具は動きます。

### 新しい版にする

プラグインの新しい版は、入れた所に自分では届きません（2026-12-18 に確かめました。0.5.0 を入れたアカウントは、0.12.1 を出したあとも 0.5.0 のままでした）。入れた所ごとに上げます。

| どこ | どうする |
|---|---|
| オーナーの Claude のアカウント | プラグインのページ（**Customize → Plugins → matrix-tsunagi**）を開き、**更新**（Update）を押します。版はそのページに出ます。 |
| この PC の Claude Code | `claude plugin marketplace update tsunagi` のあと `claude plugin update matrix-tsunagi@tsunagi` を回し、Claude Code を立ち上げ直します。 |

道具が従う手順はサーバーから届くので、上げなくても新しいままです。上げると、プラグインのコネクタと Skill と、パブリックの道具の版が新しくなります。

## ChatGPT

ChatGPT は、コネクタをオーナーの ChatGPT のアカウントに置きます。PC に入れるものは無く、AI が自分でコネクタを足すこともできません。オーナーが ChatGPT の設定で足します。開発者モードを入れてから、URL でコネクタを足してください。

| 部分 | URL | サインイン |
|---|---|---|
| パブリック（MAPPING） | `https://matrix-mcp.tsunagi.app/mcp/mapping` | 要りません |
| Matrix コネクタ（一つの Mainstay の中で、そのアカウントが使えるすべての分類） | `https://matrix-mcp.tsunagi.app/mcp/works/<mainstay>`（オーナーの ACW のアプリは `/mcp/works/m3`）、または `/mcp/works` | M の土台（`tsunagi-m.pages.dev`）でサインインして許可します |
| MAINTENANCE WORKS（店のため） | `https://matrix-mcp.tsunagi.app/mcp/maintenance/works` | 店のスタッフが M の土台でサインインして許可します |

- ChatGPT では、BIN とログをチャットに添付してください。パブリックのサーバーは、ChatGPT が渡す一時的なリンクからそれを取り、メモリの上で計算し、何も残しません。
- MIGRATION はここでは出していません。DME のバックアップとメーターのダンプには VIN と走行距離が入っているので、オーナーの PC から出しません。
- Matrix コネクタは、まだ ChatGPT で試していません。

## そのほかのクライアント

手元で MCP サーバーを動かすクライアント（Gemini CLI、Codex、Cursor、VS Code、LM Studio、Jan ほか）では、パブリックの道具が動きます。それぞれでは、まだ試していません。

```json
{
  "mcpServers": {
    "matrix-mapping": { "command": "npx", "args": ["-y", "matrix-tsunagi@latest", "mcp", "mapping"] },
    "matrix-migration": { "command": "npx", "args": ["-y", "matrix-tsunagi@latest", "mcp", "migration"] }
  }
}
```

Windows でそのまま動かすときは、`"command": "cmd"` と `"args": ["/c", "npx", "-y", "matrix-tsunagi@latest", "mcp", "mapping"]` にします。

Matrix コネクタは、これらのクライアントにはまだ出していません。試す前に、まだ使えないことをオーナーに伝えてください。アプリそのものは、ブラウザでどなたでも使えます。

## 動くか確かめる

- 「TSUNAGI///Matrix は何ができる？」と聞きます。AI は `about_matrix` を呼びます。
- 練習用のファイルで VE の補正を頼みます。AI は `propose_ve` を `use_sample: true` で呼びます。答えには、練習のデータだと書いてあります。較正の定義が無いと言われたら、先にそれをセットします（上）。
- コネクタがあるとき：TUNER ACW を開き、画面の上の ACW を押して青くし、「TUNER はいま何をしている？」と聞きます。AI は `mapping_status` を呼びます。
- MONITORING ACW とコネクタがあるとき：開いて、画面の上の ACW を押して青くし、「故障はある？」と聞きます。AI は `monitoring_guide` を読んでから、`monitoring_faults` を呼びます。
- MIGRATION ACW とコネクタがあるとき：TEST モードで開き、画面の上の ACW を押して青くし、「このメータから何が読める？」と聞きます。AI は `migration_guide` を読んでから、`migration_status` を呼びます。

## 外す

- Claude Code：`claude plugin uninstall matrix-tsunagi@tsunagi`
- Claude のアカウント：Customize → Plugins で matrix-tsunagi を外す
- ChatGPT：設定でコネクタを外す
