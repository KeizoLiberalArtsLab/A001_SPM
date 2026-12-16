# SPM Waveform Lab

## 公開URL（ChatGPTサインイン不要）

**[SPM Waveform Labを開く](https://keizoliberalartslab.github.io/A001_SPM/)**

学生への配布用URL（コピー用）：

```text
https://keizoliberalartslab.github.io/A001_SPM/
```

Windows・Macのブラウザーから利用できます。ChatGPTアカウントは不要です。ブラウザー版は解析エンジンを外部配信元から読み込むため、ネット接続が必要です。入力データの送信は行いません。

## オフラインのスタンドアロン版

[ダウンロード一覧（Windows・Mac）](https://github.com/KeizoLiberalArtsLab/A001_SPM/releases/latest)

- [Windows x64版（一般的なWindows PC）](https://github.com/KeizoLiberalArtsLab/A001_SPM/releases/download/v1.1.1-standalone/SPM-Waveform-Lab-1.1.1-win-x64.zip)
- [Windows ARM64版](https://github.com/KeizoLiberalArtsLab/A001_SPM/releases/download/v1.1.1-standalone/SPM-Waveform-Lab-1.1.1-win-arm64.zip)
- [Mac Apple Silicon版（M1以降）](https://github.com/KeizoLiberalArtsLab/A001_SPM/releases/download/v1.1.1-standalone/SPM-Waveform-Lab-1.1.1-arm64.dmg)

WindowsはZIPを「すべて展開」し、フォルダー内のアプリを起動してください。MacはDMG内のアプリをApplicationsへコピーします。解析エンジンを同梱しているため、利用時のネット接続・ChatGPTサインイン・Pythonの別途インストールは不要です。Windows版は実機未検証、Mac版はアドホック署名で未公証です。

Excelから表をコピーしてセルへ貼り付け、SPM1D解析を行う静的Webアプリ。
元のColabノートブックは変更していません。

https://spm-waveform-lab-k.earlyjewel8.chatgpt.site/

## ファイル読み込み

Visual3DのJSON（title / graphdata）を読み込めます。「解析用の表に反映」でグラフのタイトルと縦軸名・単位（Y_axis_label）も自動設定します。グループ名は列ごとに編集でき、Mean・Std Devは初期選択から除外します。

Visual3Dのタブ区切りTXTにも対応しています。ITEM行の次から波形を読み込み、平均・標準偏差の列は初期選択から除外します。各波形のグループ名はプレビューで変更できます。長いファイルパスは折り返して全文を表示します。

Excel（.xlsx / .xls）・CSV・TSV・TXT・JSONを20 MBまでブラウザ内で読み込みます。
ファイル内容は元の行番号付きプレビューで確認できます（50行ずつ切り替え）。
Excelはシートを選択でき、グループ名の行、データ開始・終了行を指定して
「解析用の表に反映」すると編集可能な入力表に読み込みます。
従来のColab用Excelはグループ名5行目、データ開始6行目に設定してください。

Visual3D形式などの5行目ラベルを候補として自動認識します。元の列記号と
グループ名を一覧表示し、解析列の選択、グループ名の一括変更、列ごとの変更ができます。
空欄ラベル列は初期状態では解析対象外（平均・標準偏差列など）。元ファイルは変更しません。
同じ名前に変更した列は1つの群にまとまります。
Visual3D形式（5行目ラベル・3行目Mean/Std Dev）はA列の行番号を除き、横軸0〜100%を
初期設定とします。「横軸の扱い」で元のA列の値を使う設定にも変更できます。

CSVはUTF-8・Shift_JISの自動判定（BOM付きUTF-16にも対応）、文字コードの指定、
カンマ・タブ・セミコロン区切り、引用符付きフィールドに対応。
数式は保存済みの値を使用し、再計算はしません。未計算数式は明示します。
プレビューは10000行・201列、解析範囲は2001時点までです。

Excel読み込みにはSheetJS CE 0.20.3を同梱しています。
配布元: https://cdn.sheetjs.com/xlsx-0.20.3/package/dist/xlsx.full.min.js
ライセンス: dist/vendor/SheetJS-LICENSE.txt

## 起動

VS Codeでこの `SPM` フォルダーを開き、Run and Debugから
「SPM: ローカルで起動・デバッグ」を選んでF5を押すと、
ローカルHTTPサーバーとChromeが起動します。

ターミナルから起動する場合は、このディレクトリで
`python3 -m http.server 8765 --bind 127.0.0.1 --directory web-app/dist` を実行し、
`http://127.0.0.1:8765` を開きます。`file://` ではJavaScriptモジュールとWorkerが動かず、
サンプルの読み込みや解析を利用できません。
サーバーの終了は、VS Codeの「タスクの終了」または実行中のターミナルでCtrl+Cを押します。
公開時は `dist/` をHTTPSの静的ホスティングに配置します。

## 表示言語

ヘッダーの「SPM Waveform Lab」横のプルダウンで、日本語・English・Italianoを切り替えられます。
入力値・グループ名・解析設定・結果は保持し、画面の案内や操作ボタンを翻訳します。
選択した言語だけをブラウザに保存し、入力データは保存しません。
`?lang=en` または `?lang=it` をURLに付けると、その言語で開けます。

## 入力

- 先頭行: グループ名。同名の列を同一群として扱います。
- 各列: 1人または独立した1観測の波形。
- 各行: 同じ時点の値。
- 時間列あり: 先頭列は等間隔・昇順の時間値。軸の単位は任意です。
- 時間列なし: 「先頭列を時間として使う」を外すと0〜100に正規化した横軸を使用。
- 左上からの複数セル貼り付けは表全体を置き換えます。途中のセルへの貼り付けは部分更新。
- 上限: 2001時点、時間列込み201列。欠測の自動補間・自動除外はしません。

## 解析

- 対応ありt検定、Student/Welchの対応なしt検定（すべて両側）。
- 独立群の一元配置ANOVA（等分散）。反復測定ANOVAには未対応。
- 任意の事後比較: ANOVAが有意な場合のみ全ペアを等分散t検定し、
  alpha / ペア数の厳密なBonferroni閾値でSPM推論。クラスターp値はペア数を掛けて補正。
- 信頼区間: 各群の点ごとの95%CI。Studentのt分布を使用。同時信頼帯ではありません。
- クラスター端点は小数精度を維持し、入力時間座標へ線形変換。
- 元ノートブックのFDRと、時点を平坦化したTukey HSDは移植していません。
  SPMの事後比較には平滑性推定の制約があります。
  https://spm1d.org/spm1d-v0.4/doc/PostHoc/anova.html

解析設定の「spm1d バージョン」で **0.5.1（最新版・初期値）** と **0.4.54（従来版）** を切り替えられます。
切替後は入力を保持し、解析結果は再実行で更新します。結果画面とCSV・JSONに使用バージョンが記録されます。
同じ検定でもバージョンで結果が異なる場合があるので、再現時は元のバージョンを選んでください。
検定の種類は従来どおりで、一元配置ANOVAは対応のない等分散の比較です（反復測定ANOVAは未対応）。

ブラウザー版は、選択したバージョンの固定された解析エンジンを初回に取得します（Pyodide 0.27.7、CDN・PyPI）。
入力はWeb Worker内で処理し、データ送信・ブラウザ永続保存は実装していません。
初回起動にはネット接続と十分なメモリが必要です。

## 出力

平均波形・SPM統計量・有意区間表。SVG/PNG、結果CSV、入力TSV、
入力と設定と全結果を含むJSONをダウンロードできます。

## 検証

numpy / scipy / matplotlib と spm1d 0.5.1 または 0.4.54 を入れた個別のPython環境で
`python -m unittest discover -s tests -v` を実行。
各検定をspm1dの直接呼び出しと照合し、時間座標への変換、Bonferroni閾値、
不正入力の拒否、非有意ANOVAでの事後比較スキップを確認します。
ブラウザでの動作確認は別途必要です。

ファイル読み込みの検証: `node --test tests/test_import.mjs`
XLSX/XLS複数シート、行範囲、CSVの引用符・改行・欠測・文字コードを検証します。
