# SPM Waveform Lab — オフラインMac版

`release/SPM Waveform Lab.app` をダブルクリックして起動します。
配布用DMGではアプリをApplicationsフォルダへドラッグしてから起動します。
Apple Silicon（M1以降）・macOS 13以降用です。Intel Mac版は含まれません。
PythonやNode.jsのインストール、ネット接続は利用時に不要です。
Web版と同じ画面および検定を使用します。

## オフライン動作

画面、Excel読込、Pyodide 0.27.7、spm1d 0.5.1と0.4.54、およびNumPy・SciPy・Matplotlibと推移的依存をアプリ内に同梱します。
Electron 45.5.0上で127.0.0.1のみの一時HTTPサーバーから読み込みます。
アプリのセッションは外部URLへの通信を遮断します。外部参考リンクはオフラインでは開けません。
入力データは解析Worker内で処理し、保存ボタンから指定したファイルのみ書き出します。

## 再ビルド

```sh
python3 mac-app/build.py
```

ビルド時のみインターネット・Python 3・macOS標準のdittoとcodesignが必要です。
実行場所によらず、このスクリプトの親ディレクトリに出力します。
ダウンロードは`cache/`に保持し、パッケージのSHA256を公式メタデータと照合します。
アプリ内の`Contents/Resources/app/site/runtime/runtime-inventory.json`に依存一覧があります。
生成物とキャッシュはGitから除外しています。

## 確認

`--offline-smoke`は新規プロファイルで、両バージョンでの4種の検定、プルダウン切替、ANOVAの事後比較、言語切替、Excel取込、結果グラフを検証して終了します。

```sh
env -u ELECTRON_RUN_AS_NODE \
  SPM_SMOKE_EXPORT_DIR=/private/tmp/spm-export-check \
  'mac-app/release/SPM Waveform Lab.app/Contents/MacOS/Electron' \
  --offline-smoke --user-data-dir=/private/tmp/spm-fresh-profile
```

`SPM_SMOKE_EXPORT_DIR`指定時はJSON・CSV・TSVの保存完了も検証します。
ローカルのアドホック署名付きです。Apple Developer IDでの署名と公証は行っていません。
他のMacへの配布に向けた署名・公証は別途必要です。

配布形式の仕組み: https://www.electronjs.org/docs/latest/tutorial/application-distribution/
Pyodide: https://pyodide.org/en/0.27.7/usage/downloading-and-deploying.html
