SPM Waveform Lab 1.0.0 — 完全オフラインWindows版

【起動】
1. ZIPを右クリックし「すべて展開」を選びます。
2. 展開したフォルダの「SPM Waveform Lab.exe」を起動します。
ZIP内から直接実行しないでください。exeだけを取り出さず、フォルダ全体を保管してください。
Python・Node.jsのインストールやネット接続は不要です。

【版の選択】
win-x64: Intel / AMDの64bit Windows向け。
win-arm64: ARM版Windows向け。Apple Silicon Mac上のParallelsでは通常こちらを使います。
32bit Windowsには対応しません。
Windows上での実動作は未検証です。署名・SmartScreenの信頼性確認は未実施です。

【動作確認】
ネット接続を切った状態で、初回起動から次の操作を確認してください。
・サンプルの入力、またはExcel / CSVの読込とプレビュー
・列とグループの選択、解析用の表への反映
・対応ありt検定、Student t検定、Welch t検定、ANOVAと事後比較
・グラフ、言語切替、日本語ファイル名での読込
・結果のCSV / JSON、入力TSV、SVG / PNGの保存
結果を保存してからアプリを閉じてください。入力内容は自動保存されません。

【自動確認（任意）】
offline-test.cmdをダブルクリックすると、新規キャッシュでテストを実行します。
4種の検定、ANOVA事後比較、言語切替、合成Excel取込、グラフ、JSON/CSV/TSV保存を確認します。
通常画面は表示しません。完了時にログと結果を表示します。
ログと出力はWindowsの一時フォルダ内（コマンド画面に表示される場所）に保存します。
これは手動での画面操作確認を置き換えるものではありません。

【オフライン構成】
Pyodide 0.27.7、spm1d 0.4.54、NumPy、SciPy、Matplotlibなどを同梱しています。
Mac版と同じ解析コードを使用します。127.0.0.1のみのローカルサーバーをアプリ内で起動します。
アプリの外部Web通信は遮断します。オンラインの参考資料リンクは開けません。
各ライセンスはLICENSE、LICENSES.chromium.html、resources/app/site/runtime内にあります。
SHA256SUMS.jsonに同梱ファイルの検証用ハッシュを記載しています。
