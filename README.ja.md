# TSUNAGI///Matrix

<!-- BEGIN:readme-switch — tsunagi-m scripts/readme.mjs --write; do not edit by hand -->
[English](README.md) | 日本語
<!-- END:readme-switch -->

<!-- readme: reviewed 0.6.0, english c29c8f8faa3c -->

TSUNAGI の BMW E46 M3 のツールの計算を、あなたとあなたの AI のために。ライブラリ、コマンド、MCP サーバーで、DME、SMG II、DME のバックアップ、メーターの EEPROM のファイルを、お手元の PC で読みます。車もケーブルも要りません。TSUNAGI///Matrix は、TSUNAGI///M の中で AI とツールをつなぐ接点で、MAPPING と MIGRATION の二つのカテゴリを持ちます。

## 使う

<!-- BEGIN:readme-open — tsunagi-m scripts/readme.mjs --write; do not edit by hand -->
- サイト：<https://matrix-mcp.tsunagi.app>
- npm：[`matrix-tsunagi`](https://www.npmjs.com/package/matrix-tsunagi)
- パッケージの計算と MCP サーバーは、誰でも、無償で、サインインせずに使えます。
<!-- END:readme-open -->

```bash
npx matrix-tsunagi mapping definition CSL_0401_Karter16_v3_6_publish.xdf
npx matrix-tsunagi mapping ve --sample
```

- 動く所：Node.js 18 以上の入った PC。ChatGPT からは、MAPPING のサーバーにリモートでつなぎます（下）。
- 要るもの：ファイルだけ。DME の BIN を読むには、較正の定義も要ります。karter16 さんが作ったもので、このパッケージには入っていません。[`CSL_0401_Karter16_v3_6_publish.xdf`](https://github.com/karter16/CSL_0401_Binary_Disassembly_Notes/tree/master/XDF) をご自分でダウンロードし（そこでファイルを開き、「Download raw file」）、上の一行目で一度だけセットします。お手元の PC に残ります。プラグインで 0.5 以前を使っていた PC では、セットするまで、その版がそのまま答えます。
- `--sample` はパッケージに入っている練習用のファイルで動きます。ご自分のファイルなら `--bin <file.bin> --log <file.csv>` に替えます。
- AI アシスタント（Claude、ChatGPT ほか）に入れるときは、[INSTALL.ja.md](INSTALL.ja.md)（英語は [INSTALL.md](INSTALL.md)）を AI に渡してください。AI が、自分のクライアントに合うものを入れられるように書いてあります。

## AI と一緒に

<!-- BEGIN:readme-ai — tsunagi-m scripts/readme.mjs --write; do not edit by hand -->
- **Matrix コネクタ**：開いている ACW 版を、自分の AI と一緒に使えます。[MESH](https://m3.tsunagi.app/mesh) で MOROMI を仕込んだ方のものです。入れ方：[INSTALL](https://github.com/mushitaro/matrix-tsunagi/blob/main/INSTALL.md)。
- **無料の MCP サーバー（MAPPING）**：渡したファイルを AI が読み、計算します。自分の PC で動き、サインインは要りません：`npx -y matrix-tsunagi mcp mapping`
- **無料の MCP サーバー（MIGRATION）**：渡したファイルを AI が読み、計算します。自分の PC で動き、サインインは要りません：`npx -y matrix-tsunagi mcp migration`
- MOROMI について：[MESH](https://m3.tsunagi.app/mesh)
<!-- END:readme-ai -->

### 二つの MCP サーバー

MAPPING のサーバーは、計算をツールとして出します。TUNER の `read_bin`、`read_log`、`propose_ve`、`propose_rfkorr` と、ダウンロードした較正の定義を一度だけお手元の PC に置く `set_definition`。SMG2 の `smg2_image`、`smg2_read`、`smg2_compare`。そして `about_matrix`。MIGRATION のサーバー（`npx -y matrix-tsunagi mcp migration`、または `npx -y matrix-tsunagi-migration`）は、`boot_backup`、`boot_compare`、`m35080_read`、`m35080_compare`、`about_matrix` を出し、どれも読むだけです。どちらも手元で stdio で動きます。

Claude Code：

```bash
claude mcp add matrix-tsunagi-mapping -- npx -y matrix-tsunagi mcp mapping
```

Claude Desktop（`claude_desktop_config.json`）：

```json
{
  "mcpServers": {
    "matrix-tsunagi-mapping": {
      "command": "npx",
      "args": ["-y", "matrix-tsunagi", "mcp", "mapping"]
    }
  }
}
```

Windows で `npx` が見つからないときは、`"command": "cmd"` と `"args": ["/c", "npx", "-y", "matrix-tsunagi", "mcp", "mapping"]` にします。

### リモート（ChatGPT）

npm を動かせない AI のために、MAPPING のサーバーはリモートでも動きます：`https://matrix-mcp.tsunagi.app/mcp/mapping`。ChatGPT では開発者モード（設定 → セキュリティとログイン）をオンにし、この URL で追加して、BIN とログをチャットに添付して訊きます。返すのは値だけなので、調整済みの BIN は無料の TUNER で作ります。MAPPING だけです。MIGRATION のファイルには VIN と走行距離が入っているので、お手元の PC から出しません。

### Claude のプラグイン

[`plugin/`](plugin/README.md) は、両方を一つにしたものです。パブリックの側は、MAPPING と MIGRATION のサーバーをこの PC（Claude Code）で動かし、Skill `matrix-public` が付きます。もう一方は Matrix コネクタ（`/mcp/works`）で、MOROMI を仕込んだ方のものです。開いている ACW 版を、あなたの AI と一緒に動かします。車を記録している TUNER ACW、車を読んでいる MONITORING ACW、机の上のメータを診ている MIGRATION ACW を、電話からも。Skill `mapping-drive`、`monitoring-drive`、`migration-drive` が付きます。Skill は入口だけで、手順はサーバー（`about_matrix` の `howToUse`、`mapping_guide`、`monitoring_guide`、`migration_guide`）が持つので、ツールと一緒に新しくなります。

### AI アシスタントへ

- 最初に一度 `npx matrix-tsunagi describe` を実行します。どのコマンドも JSON を標準出力に出し、エラーは JSON を標準エラーに出して終了コード 1 で終わります。
- 結果には、伝える `summary`、数の `result`、どのツールのどの版とコミットが計算したか、試験中の計算かを言う `source` があります。
- `apply` は、結果を車に書く必要があるときだけ付きます。どのアプリか（公開版か ACW 版か。どちらもどなたでも無償）と、どうするかを言います。`apply.how` と `source.note` は英語と日本語です。
- ファイルがまだ無ければ、`--sample` で練習用の BIN と走行で動きを見せられます。

## できること

- **CSL 化した MSS54HP の VE（alpha-N）マップを、Testo のログから補正する**：どのセルをどれだけ変えるか、どのセルにもっと走行が要り、どう走ればよいか。`--out` を付けると、チェックサムを直した調整済みの BIN も出します。同じ二つのファイルから TUNER の DOWNLOAD TUNED が出すものと 1 バイトも違いません。
- **MSS54HP の BIN を読む**：中身、チェックサムが合っているか、どのパッチが入っているか。
- **走行ログを読む**：サンプルが使われなかった理由（冷えたエンジン、過渡、全開、燃料カット…）と、次の走行で何を変えればよいか。
- **rf_korr の表を出す**（KF_RF_KORR_DRREL、排気温度による密度補正）。セルごとに根拠つき。試験中で、値だけです。
- **SMG II のファイルの正体を言う**（24 KiB の窓か 512 KiB の全体か、ZB 番号、CRC）。お手持ちの XDF で**較正を解読する**（変速点、ギア比、クラッチ、ローンチ）。**二つを比べる**。
- **BOOT の DME のバックアップを読む**：各プロセッサのブートローダとその CRC、プログラム番号、CSL 化の残り。二つを比べる。
- **メーターの M35080 EEPROM のバックアップを読む**：本物のチップの読み出しか、セキュアカウンタの走行距離、配置とチェックサム、VIN の写しが合っているか。二つを比べる。

```bash
npx matrix-tsunagi mapping ve --bin my.bin --log drive.csv --out tuned.bin
npx matrix-tsunagi mapping bin my.bin
npx matrix-tsunagi mapping log drive.csv --bin my.bin
npx matrix-tsunagi mapping rfkorr --bin my.bin --log drive.csv
npx matrix-tsunagi mapping smg2 image smg.bin
npx matrix-tsunagi mapping smg2 read smg.bin --xdf Siemens_SMG_II_510_512K.xdf --item "A1 Speed"
npx matrix-tsunagi mapping smg2 compare before.bin after.bin --xdf Siemens_SMG_II_510_512K.xdf
npx matrix-tsunagi migration boot backup dme-backup.bin
npx matrix-tsunagi migration m35080 read eeprom.bin
npx matrix-tsunagi describe
```

MOROMI を仕込んでサインインすると：Matrix コネクタで、あなたの AI が、開いている ACW のアプリと一緒に、読む、記録する、調べたことを書き残す、保存する。変えることはどれも、あなたの「いいよ」のあとです。

### 入れるもの

- **BIN**：65,536 バイトの MSS54HP の較正の部分（「0401 partial BIN」）。TUNER が読み書きするファイルです。
- **ログ**：見出しの行がある CSV。Testo の MSS54 の書き出しか、TUNER が書き出した CSV。要る列が無ければ、受け付ける見出しの名前をエラーが言います。
- **較正の定義**：karter16 さんの、CSL 0401 の較正の TunerPro の定義 v3.6、`CSL_0401_Karter16_v3_6_publish.xdf`。BIN を読むときに要ります。ログだけなら要りません。一度セットするか（`mapping definition`、またはツールの `set_definition`）、`--xdf` でそのコマンドにだけ渡します。ほかの版は、違う位置で読まずに断ります。
- **SMG II のファイル**：SMG II 510 の 24,576 バイトの較正の窓か、524,288 バイトの全体。E46M3SMG2 /// MAPPING が読んで保存するとおりのもの。
- **DME のバックアップ**：1,048,576 バイトの MSS54HP の全体（マスターとスレーブ）。BOOT がバックアップするとおりのもの。
- **M35080 のファイル**：1,024 バイトのメーターの EEPROM。E46 M35080 /// MIGRATION がバックアップするとおりのもの。
- **SMG II の XDF**：MS4X Dev Team の TunerPro の定義。窓なら `Siemens_SMG_II_510_24K.xdf`、全体なら `_512K.xdf`。違う方は、ずれた位置で読まずに断ります。ここには入っていません。E46M3SMG2 /// MAPPING の ACW 版に入っていて、MOROMI を仕込んでサインインした方が使えます。

## 安全

- 車に書くもの：ありません。このパッケージは計算して読むだけです。結果を車に書くのはアプリで、画面で人が行います。
- 戻せないもの：ありません。渡されたファイルを変えません。MIGRATION は読むだけで、ファイルを書き換える関数はパッケージに入っておらず、`npm run verify` がそれを確かめます。
- **VIN と DME の識別情報は出力しません。** コマンドが出したものは、AI との会話に入るからです。
- Matrix コネクタでも、AI は ECU に書き込まず、フラッシュせず、新しいケーブルを許可しません。停車中の車に仕事を送るのは人の「いいよ」のあとだけで、止めるのは誰でもいつでもできます。

| 結果 | 車に書くのは |
|---|---|
| VE マップ（`ve`） | [MSS54HP CSL CONVERT /// TUNER](https://mss54hp-csl-convert-tuner.tsunagi.app/)。無料、ブラウザで、K+DCAN ケーブルで。`--out` でも同じファイルをここで保存できます。 |
| rf_korr の表（`rfkorr`） | TUNER の ACW 版がファイルにして書き込みます。このパッケージが返すのは値だけです。 |
| DME のバックアップ（`migration boot`） | OBD からの DME のバックアップ、その検証、CSL 化の計画は、MSS54HP CSL CONVERT /// BOOT の ACW 版で行います。 |
| メーターの EEPROM（`migration m35080`） | M35080 の読み出し、バックアップと修復、交換するメーターへの本来の走行距離とコーディングの引き継ぎは、E46 M35080 /// MIGRATION の ACW 版で行います。カウンタは増やす方向にしか書けず、本来の値を引き継ぐためのものです。 |
| SMG II の較正（`smg2`） | 車からの読み取りと保存は、E46M3SMG2 /// MAPPING の ACW 版で行います。そこで MS4X の定義を使った解読と編集は、MOROMI で使えます。このパッケージは読む、解読する、比べるだけです。 |

ACW 版（AGENTS Co-WORKS）は、どなたでも無償で、サインインせずに使えます。[MESH](https://m3.tsunagi.app/mesh) で仕込む MOROMI は、あなたの AI がアプリと一緒に働く機能のためのもので、一回限りのお支払い、自動更新はありません。仕込むときに MOROMI を MILESTONE に置いて使い道のご希望を示せますが、これはご希望の表示で、公開や時期を約束するものではありません。

## 仕組み

**TSUNAGI///M** は、TSUNAGI が E46 M3（S54 エンジン、MSS54HP DME、SMG II）のために作るツールの家族です。オーナーは [m3.tsunagi.app](https://m3.tsunagi.app) でツールに出会い、AI はここで出会います。Matrix は自分では計算せず、各ツールのコードを、カテゴリごとに AI へ渡します。MAPPING は [MSS54HP CSL CONVERT /// TUNER](https://mss54hp-csl-convert-tuner.tsunagi.app/) と E46M3SMG2 /// MAPPING。MIGRATION は、MSS54HP CSL CONVERT /// BOOT と E46 M35080 /// MIGRATION のバックアップを読みます。

関連する記事：[DMEチューニングも、AIで次のステージへ](https://m3.tsunagi.app/mapping/auto-tuning-loop-architecture)

### 数はどこから来るか

このパッケージは何も作り直しません。各ツールの公開リポジトリのコードを、サブモジュールが固定したコミットのまま束ねています：
[mushitaro/mss54hp-csl-convert-tuner](https://github.com/mushitaro/mss54hp-csl-convert-tuner)（`vendor/tuner`）、
[mushitaro/e46m3smg2-mapping](https://github.com/mushitaro/e46m3smg2-mapping)（`vendor/smg2`）、
[mushitaro/mss54hp-csl-convert-boot](https://github.com/mushitaro/mss54hp-csl-convert-boot)（`vendor/boot`）、
[mushitaro/e46-m35080-migration](https://github.com/mushitaro/e46-m35080-migration)（`vendor/m35080`）。
どの結果も、`source` にツール、版、コミットを書きます。

束ねるときに一つだけ変えます。TUNER のコードが DME の較正の番地や倍率を持っている所を、あなたがセットした定義から名前で引く形に置き換えます。その番地はパッケージに一つも入っておらず、入ると `npm run verify` が止まります。

`npm run verify` は、調整済みの BIN を、同じコミットの TUNER 自身の DOWNLOAD TUNED から測った SHA-256 に、SMG2 の解読を、アプリ自身の `loadDefinition` に項目ごとに合わせます。どちらも、比べ方が落ちうることを見せる対照を持っています。

### ライブラリ

```js
import { mapping } from 'matrix-tsunagi';
import fs from 'node:fs';

const definition = await mapping.openDefinition(new Uint8Array(fs.readFileSync('CSL_0401_Karter16_v3_6_publish.xdf')));
const ve = mapping.proposeVe({
  bin: new Uint8Array(fs.readFileSync('my.bin')),
  csv: fs.readFileSync('drive.csv', 'utf8'),
  definition,
});
console.log(ve.summary);
fs.writeFileSync('tuned.bin', ve.tunedBin);
```

`mapping.readBin`、`mapping.readLog`、`mapping.proposeRfKorr` も同じものを受け取ります。`mapping.setDefaultDefinition(definition)` で全部の呼び出しに効かせられ、`definitionFor()` はこの PC に置いた定義を返します。SMG2 には `mapping.smg2Image({ image })`、`mapping.smg2Read({ image, xdf, item })`、`mapping.smg2Compare({ image, other, xdf })` があり、`xdf` は定義の本文です。

## 開発

```bash
git clone --recursive https://github.com/mushitaro/matrix-tsunagi
cd matrix-tsunagi && npm install && npm run verify
```

- `npm run verify` は、ビルド、型の検査、すべての検査を回します。`npm run plugin:pack` は claude.ai に上げるプラグインの ZIP を作ります。
- このリポジトリに無いもの：較正の定義。無いときは、同じ数を持つ作り物の定義で検査します。あるとき（`MATERIAL_XDF=<file>`、またはこの PC に置いたもの）は、本物で検査します。
- 同じく無いもの：MS4X の定義と、車の SMG II のファイル（公開できないもの）。無いと SMG2 の解読の検査は SKIP になり、SKIP は合格ではありません（`SMG2_PRIVATE` で、それらがある作業コピーを指します）。

## リリース

<!-- BEGIN:readme-release — tsunagi-m scripts/readme.mjs --write; do not edit by hand -->
| 環境 | 住所 | 中身 |
|---|---|---|
| npm | [`matrix-tsunagi`](https://www.npmjs.com/package/matrix-tsunagi) | パッケージ |
| 本番 | <https://matrix-mcp.tsunagi.app> | サイト |

リリースは、TSUNAGI///M の `tsunagi-m-release` に従います。
<!-- END:readme-release -->

npm には、MCP Registry のための MIGRATION のサーバーの名前も出しています（[`packages/migration`](packages/migration/README.md)）。`prepublishOnly` は `npm run verify` を回します。PC ごとに較正の定義がどこから来るか、まだ無い PC でどうなるかは [docs/definition.md](docs/definition.md)（英語）にあります。

## プライバシー

お手元の PC で動かすと、あなたのものはどこにも送りません。ファイルは、渡された場所から読みます。残すのは、あなたがセットした較正の定義だけで、ホームフォルダの `.matrix-tsunagi` に置きます。リモートの MAPPING のサーバーは、AI が渡す一時的なリンクからファイルを取り、メモリの中で計算して結果を返し、何も残しません。Matrix コネクタでは、呼び出しと答えは中継のメモリを通ってあなたの開いているタブへ届き、その中身は何も保存しません。[プライバシーポリシー §11（Matrix）](https://m3.tsunagi.app/privacy-policy#matrix)

## ライセンスとクレジット

MIT、© TSUNAGI。束ねているもの（練習用の BIN を含む）と、それが誰のものかは [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md) にあります。XDF の定義は karter16 さん（DME）と MS4X Dev Team（SMG II）のもので、このパッケージには入っていません。
