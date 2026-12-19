// Japanese source text maps to English and Italian UI translations.
export const messages = {
"SPM解析の論文での書き方：例文と参考文献": ["Writing about SPM in a paper: examples and references", "Scrivere un articolo con SPM: esempi e riferimenti"],
"［ ］内は実際のデータや解析設定に置き換えてください。バージョンにはアプリのバージョンではなく、解析結果画面または出力ファイルに記載されたspm1dのバージョンを記入します。研究デザインに合う検定の例文を一つ選んでください。": ["Replace the bracketed text with the settings and data actually used. Use the spm1d version shown in the analysis results or export, not the app version. Choose only the test sentence that matches your study design.", "Sostituire il testo tra parentesi con dati e impostazioni realmente utilizzati. Indicare la versione di spm1d mostrata nei risultati o nel file esportato, non quella dell’app. Scegliere solo il test adatto al disegno dello studio."],
"方法：共通の記述": ["Methods: common wording", "Metodi: descrizione generale"],
"［測定項目］の波形を［解析範囲、例：歩行周期の0～100%］にわたって比較するため、Pythonパッケージspm1d（バージョン［版番号］；Pataky, 2012）を用いて一次元統計的パラメトリックマッピング（SPM1D）を行った。波形は［実施した前処理、位置合わせ、時間正規化の方法］で処理し、1波形あたり［時点数］点とした。": ["We used one-dimensional statistical parametric mapping (SPM1D) as implemented in the Python package spm1d (version [version]; Pataky, 2012) to compare [outcome] waveforms over [analysis domain, e.g., 0–100% of the gait cycle]. Waveforms were [describe preprocessing, alignment, and time normalization, if used], with [number] samples per waveform.", "Abbiamo utilizzato la mappatura statistica parametrica unidimensionale (SPM1D), implementata nel pacchetto Python spm1d (versione [versione]; Pataky, 2012), per confrontare le curve di [variabile] in [dominio, ad esempio 0–100% del ciclo del passo]. Le curve sono state elaborate mediante [pre-elaborazione, allineamento e normalizzazione temporale], con [numero] punti per curva."],
"方法：実施した検定を一つ選ぶ": ["Methods: choose one test", "Metodi: scegliere un test"],
"対応ありt検定：": ["Paired t-test:", "Test t appaiato:"],
"同一の参加者［n］名における［条件A］と［条件B］を、両側の対応のあるSPM{t}検定で比較した。": ["We compared [condition A] and [condition B] in the same [n] participants using a two-tailed paired SPM{t} test.", "Abbiamo confrontato [condizione A] e [condizione B] negli stessi [n] partecipanti con un test SPM{t} appaiato a due code."],
"対応なしt検定（等分散）：": ["Independent t-test, equal variances:", "Test t indipendente, varianze uguali:"],
"［群A、n＝…］と［群B、n＝…］を、等分散を仮定した両側の対応のないSPM{t}検定で比較した。": ["We compared [group A, n = …] and [group B, n = …] using a two-tailed independent-samples SPM{t} test assuming equal variances.", "Abbiamo confrontato [gruppo A, n = …] e [gruppo B, n = …] mediante un test SPM{t} per campioni indipendenti a due code, assumendo varianze uguali."],
"対応なしt検定（不等分散）：": ["Independent t-test, unequal variances:", "Test t indipendente, varianze diverse:"],
"［群A、n＝…］と［群B、n＝…］を、等分散を仮定しない両側のSPM{t}検定（Welch型）で比較した。": ["We compared [group A, n = …] and [group B, n = …] using a two-tailed unequal-variance (Welch-type) SPM{t} test for independent samples.", "Abbiamo confrontato [gruppo A, n = …] e [gruppo B, n = …] mediante un test SPM{t} per campioni indipendenti a due code, senza assumere varianze uguali (tipo Welch)."],
"一元配置分散分析：": ["One-way ANOVA:", "ANOVA a una via:"],
"［各群と標本数］を、等分散を仮定した独立群の一元配置SPM{F}分散分析で比較した。この例文は反復測定分散分析には使用できない。": ["We compared [list groups and sample sizes] using a one-way between-subjects SPM{F} ANOVA assuming equal variances. This example is not for repeated-measures ANOVA.", "Abbiamo confrontato [gruppi e numerosità] mediante un’ANOVA SPM{F} a una via tra soggetti, assumendo varianze uguali. Questo esempio non riguarda l’ANOVA a misure ripetute."],
"同じ参加者の複数試行をまとめた場合は、参加者ごとの代表波形をどのように求めたかを記載してください。反復試行を別々の参加者として数えないでください。": ["If multiple trials from a participant were combined, describe how the participant-level waveform was constructed. Do not count repeated trials as independent participants.", "Se sono state aggregate più prove di uno stesso partecipante, descrivere come è stata costruita la curva individuale. Non contare le prove ripetute come partecipanti indipendenti."],
"方法：統計的推論と事後比較": ["Methods: inference and optional post hoc comparisons", "Metodi: inferenza e confronti post hoc"],
"解析範囲全体に対して、ランダム場理論に基づき、有意水準α＝［値、例：0.05］に対応するSPMの臨界閾値を求めた（Pataky, 2016）。有意クラスターごとに、その範囲とクラスター単位のp値を報告した。": ["The critical SPM threshold was determined using random field theory at α = [value, e.g., 0.05] across the analysis domain (Pataky, 2016). We report the extent of each significant cluster and its cluster-level p-value.", "La soglia critica SPM è stata determinata mediante la teoria dei campi casuali con α = [valore, ad esempio 0.05] sull’intero dominio di analisi (Pataky, 2016). Per ogni cluster significativo riportiamo l’estensione e il valore p a livello di cluster."],
"事後比較を実施した場合のみ：": ["Add only if post hoc comparisons were used:", "Aggiungere solo se sono stati eseguiti confronti post hoc:"],
"全体のSPM{F}検定が有意であったため、すべての群の組み合わせについて、等分散を仮定した両側SPM{t}検定を行った。［m］組の比較に対してBonferroni補正を適用した（各比較の有意水準＝［α］/［m］）。平滑性は群の組み合わせごとに推定したため、事後比較の結果は全体の検定結果と併せて解釈した。": ["Following a significant omnibus SPM{F} test, all group pairs were compared using two-tailed equal-variance SPM{t} tests. We applied a Bonferroni correction across the [m] pairwise comparisons (α per comparison = [α]/[m]). Smoothness was estimated separately for each pair, so we interpreted the post hoc results alongside the omnibus test.", "Dopo un test globale SPM{F} significativo, tutte le coppie di gruppi sono state confrontate mediante test SPM{t} a due code con varianze uguali. Abbiamo applicato la correzione di Bonferroni ai [m] confronti (α per confronto = [α]/[m]). La regolarità è stata stimata separatamente per ogni coppia; i risultati post hoc sono stati interpretati insieme al test globale."],
"結果：記述例": ["Results: example wording", "Risultati: esempio"],
"［検定名または比較した条件・群］では、SPM{t}（またはSPM{F}）の統計量波形が臨界閾値［値］を越え、［開始］から［終了］［単位］に有意クラスターが認められた（クラスター単位のp＝［値］）。": ["For [test or contrast], the SPM{t} [or SPM{F}] field crossed the critical threshold at [value], with a significant cluster spanning [start] to [end] [units] (cluster-level p = [value]).", "Per [test o confronto], la curva SPM{t} [o SPM{F}] ha superato la soglia critica [valore], con un cluster significativo da [inizio] a [fine] [unità] (p a livello di cluster = [valore])."],
"事後比較では、比較した群とBonferroni補正後のクラスター単位のp値を記載してください。クラスターの境界は観察された有意区間を示すもので、効果の正確な開始・終了時点を特定するものではありません。": ["For a post hoc contrast, identify the groups and report the Bonferroni-adjusted cluster p-value. Cluster boundaries describe the observed interval; they do not establish the exact onset or end of an effect.", "Per i confronti post hoc, indicare i gruppi e il valore p del cluster corretto con Bonferroni. I limiti dei cluster descrivono l’intervallo osservato e non stabiliscono l’inizio o la fine esatti di un effetto."],
"参考文献": ["References", "Riferimenti"],

"起動方法 / How to start / Come avviare":["How to start", "Come avviare"],
"index.htmlを直接開くとデータを読み込めません。フォルダ内の Start-Mac.command（Mac）または Start-Windows.cmd（Windows）を開いてください。Python 3が必要です。起動したターミナルは開いたままにしてください。":["To load data, launch Start-Mac.command (Mac) or Start-Windows.cmd (Windows) from this folder. Python 3 is required. Keep the terminal open.", "Per caricare i dati, avvia Start-Mac.command (Mac) o Start-Windows.cmd (Windows) dalla cartella. Serve Python 3. Lascia aperto il terminale."],

  "効果量曲線": ["Effect size curve", "Curva della dimensione dell’effetto"],
  "対応差の平均を対応差の標本標準偏差で割った効果量です。": ["The mean paired difference divided by the sample standard deviation of paired differences.", "Media delle differenze appaiate divisa per la loro deviazione standard campionaria."],
  "2群の平均差をプールした標本標準偏差で割った効果量です。Welch検定でもこの定義を使用します。": ["The difference between group means divided by the pooled sample standard deviation. This definition is also used with Welch’s test.", "Differenza tra le medie divisa per la deviazione standard campionaria combinata. Questa definizione si usa anche con il test di Welch."],
  "群間平方和を全平方和で割った効果量です。独立した一元配置ANOVAでは偏η²と一致します。": ["Between-group sum of squares divided by total sum of squares. For independent one-way ANOVA this equals partial η².", "Somma dei quadrati tra gruppi divisa per quella totale. Nell’ANOVA indipendente a una via coincide con η² parziale."],
  "全入力時点の効果量を表示します（101ポイントの入力なら101点）。背景と横棒はSPMで有意と判定された区間です。": ["Effect sizes are shown at every input time point (101 values for 101 input points). Shading and bars indicate intervals significant in SPM.", "Gli effetti sono mostrati in ogni istante (101 valori per 101 punti). Sfondo e barre indicano gli intervalli significativi secondo SPM."],
  "正の値は比較の先頭の群が高く、負の値は後の群が高いことを示します。": ["Positive values indicate higher values in the first group in the comparison; negative values indicate higher values in the second.", "Valori positivi indicano valori maggiori nel primo gruppo del confronto; valori negativi nel secondo."],
  "SPMと効果量：考え方・参考情報": ["SPM and effect sizes: interpretation and references", "SPM e dimensioni dell’effetto: interpretazione e riferimenti"],
  "SPMは波形全体を考慮して差のある区間を推論し、効果量は各時点での差の大きさを記述します。色付き区間は効果量の検定結果や信頼区間ではありません。": ["SPM makes inferences about intervals of difference while accounting for the whole waveform. Effect sizes describe the magnitude at each time point. Shaded intervals are neither tests nor confidence intervals for effect size.", "SPM identifica intervalli di differenza considerando l’intera curva. Le dimensioni dell’effetto descrivono l’entità in ogni istante. Gli intervalli colorati non sono test o intervalli di confidenza dell’effetto."],
  "対応あり：d_z(t) = mean(A−B) / SD(A−B)。独立2群：d(t) = (mean(A)−mean(B)) / s_p、s_p² = ((n_A−1)s_A² + (n_B−1)s_B²) / (n_A+n_B−2)。ANOVA：η²(t) = SS_between / SS_total。": ["Paired: d_z(t) = mean(A−B) / SD(A−B). Independent groups: d(t) = (mean(A)−mean(B)) / s_p; s_p² = ((n_A−1)s_A² + (n_B−1)s_B²) / (n_A+n_B−2). ANOVA: η²(t) = SS_between / SS_total.", "Appaiati: d_z(t) = mean(A−B) / SD(A−B). Gruppi indipendenti: d(t) = (mean(A)−mean(B)) / s_p; s_p² = ((n_A−1)s_A² + (n_B−1)s_B²) / (n_A+n_B−2). ANOVA: η²(t) = SS_between / SS_total."],
  "対応ありのd_zは条件間の相関に依存します。独立2群のdと直接同一視しないでください。ANOVAのη²は0〜1で、差の方向は示しません。": ["Paired d_z depends on the correlation between conditions and is not directly interchangeable with independent-group d. ANOVA η² ranges from 0 to 1 and has no direction.", "Il d_z appaiato dipende dalla correlazione tra condizioni e non è direttamente equivalente al d tra gruppi indipendenti. η² varia da 0 a 1 e non indica la direzione."],
  "有意区間だけを選んで効果量を要約すると、差の大きさを過大評価する選択バイアスが生じます。全時点の曲線を確認し、確証的な区間評価には事前に定めた区間や独立したデータを使用してください。効果量の大小は研究分野・測定の意味と合わせて解釈してください。": ["Summarizing only significant intervals introduces selection bias that can overestimate effects. Inspect the full curve; use predefined intervals or independent data for confirmatory interval estimates. Interpret magnitude in the context of the research field and measurement.", "Riassumere solo intervalli significativi introduce un bias di selezione che può sovrastimare gli effetti. Esaminare l’intera curva; usare intervalli prestabiliti o dati indipendenti per stime confermative. Interpretare l’entità nel contesto della ricerca e della misura."],
  "この曲線は記述的な点推定です。効果量の信頼区間や、小標本補正を行うHedges’ gは表示していません。": ["This curve shows descriptive point estimates. Effect-size confidence intervals and the small-sample correction Hedges’ g are not displayed.", "La curva mostra stime puntuali descrittive. Non sono mostrati intervalli di confidenza né la correzione per piccoli campioni Hedges’ g."],
  "効果量を計算できません。データの分散を確認してください。": ["Cannot calculate effect sizes. Check the data variance.", "Impossibile calcolare le dimensioni dell’effetto. Controllare la varianza dei dati."],

  "選択した列のグループ名を変更": ["Rename selected columns", "Rinomina le colonne selezionate"],
  "{0}列を一括変更の対象に選択": ["Select column {0} for bulk renaming", "Seleziona la colonna {0} per rinominarla in blocco"],
  "選択した{0}列を「{1}」に変更しました。「解析用の表に反映」で適用してください。": ["Renamed {0} selected columns to “{1}”. Click “Apply to analysis table” to apply.", "Rinominate {0} colonne selezionate in “{1}”. Fai clic su “Applica alla tabella di analisi” per applicare."],
  "開始行から101ポイント分のデータがありません。データ開始行を確認してください。": ["There are fewer than 101 data points from the start row. Check the data start row.", "Dalla riga iniziale non ci sono 101 punti dati. Controlla la riga iniziale dei dati."],
  "時間": ["Time", "Tempo"],
  "JSONの形式を確認してください。": ["Check the JSON format.", "Controlla il formato JSON."],
  "JSONのgraphdataには1〜200列の波形が必要です。": ["JSON graphdata must contain 1–200 waveform columns.", "graphdata JSON deve contenere 1–200 colonne di curve."],
  "JSONの波形は3〜2001時点にしてください。": ["JSON waveforms must contain 3–2001 time points.", "Le curve JSON devono contenere 3–2001 istanti."],
  "JSONの各波形の時点数・数値・framesを確認してください。": ["Check each JSON waveform's length, numeric values and frames.", "Controlla lunghezza, valori numerici e frames di ogni curva JSON."],
  "JSONの見出し情報は文字列で指定してください。": ["JSON metadata must be text.", "I metadati JSON devono essere testo."],
  "spm1d バージョン": ["spm1d version", "Versione di spm1d"],
  "0.5.1（最新版）": ["0.5.1 (latest)", "0.5.1 (più recente)"],
  "0.4.54（従来版）": ["0.4.54 (legacy)", "0.4.54 (precedente)"],
  "バージョンによって解析結果が異なる場合があります。": ["Results may differ by version.", "I risultati possono variare in base alla versione."],

  "言語": [
    "Language",
    "Lingua"
  ],
  "Excelから波形を貼り付けて、SPM1Dのt検定・一元配置分散分析をブラウザで実行。": [
    "Paste waveforms from Excel and run SPM1D t-tests and one-way ANOVA in your browser.",
    "Incolla le curve da Excel ed esegui test t e ANOVA a una via con SPM1D nel browser."
  ],
  "ブラウザ内で解析": [
    "Analysis in your browser",
    "Analisi nel browser"
  ],
  "波形の違いを、見える結果に。": [
    "See where waveforms differ.",
    "Visualizza le differenze tra le curve."
  ],
  "ファイルを読み込んで、SPM解析。": [
    "Import your data. Run SPM analysis.",
    "Importa i dati. Esegui l’analisi SPM."
  ],
  "Excel・CSVの内容を確認し、グループ間の波形の差を解析できます。": [
    "Preview Excel or CSV data and analyze waveform differences between groups.",
    "Controlla i dati Excel o CSV e analizza le differenze tra le curve dei gruppi."
  ],
  "データ入力": [
    "Data input",
    "Inserimento dati"
  ],
  "先頭行はグループ名。1列が1人・1試行、1行が同じ時点の値です。": [
    "The first row contains group names. Each column is one participant or trial; each row is the same time point.",
    "La prima riga contiene i nomi dei gruppi. Ogni colonna rappresenta un partecipante o una prova; ogni riga lo stesso istante."
  ],
  "各波形は時間正規化し、101点のデータを入力してください": [
    "Time-normalize each waveform and enter 101 data points.",
    "Normalizza ogni curva rispetto al tempo e inserisci 101 punti."
  ],
  "サンプルを試す": [
    "Try sample data",
    "Prova i dati di esempio"
  ],
  "表をクリア": [
    "Clear table",
    "Svuota la tabella"
  ],
  "Excel / CSV / TXT / JSONを読み込む": [
    "Import Excel / CSV / TXT / JSON",
    "Importa Excel / CSV / TXT / JSON"
  ],
  ".xlsx / .xls / .csv / .tsv / .txt / .json（20 MBまで）。ファイルはブラウザ内で読み込みます。": [
    ".xlsx / .xls / .csv / .tsv / .txt / .json (up to 20 MB). Files are read in your browser.",
    ".xlsx / .xls / .csv / .tsv / .txt / .json (fino a 20 MB). I file vengono letti nel browser."
  ],
  "シート": [
    "Sheet",
    "Foglio"
  ],
  "テキスト文字コード": [
    "Text encoding",
    "Codifica testo"
  ],
  "自動（UTF-8 / Shift_JIS）": [
    "Automatic (UTF-8 / Shift_JIS)",
    "Automatica (UTF-8 / Shift_JIS)"
  ],
  "区切り文字": [
    "Delimiter",
    "Separatore"
  ],
  "自動": [
    "Automatic",
    "Automatico"
  ],
  "カンマ": [
    "Comma",
    "Virgola"
  ],
  "タブ": [
    "Tab",
    "Tabulazione"
  ],
  "セミコロン": [
    "Semicolon",
    "Punto e virgola"
  ],
  "ファイル内容のプレビュー": [
    "File preview",
    "Anteprima del file"
  ],
  "プレビューを確認し、「解析用の表に反映」を押してください。反映するまでは、下の入力表と解析対象は切り替わりません。": [
    "Check the preview, then click “Apply to analysis table”. The input table and analysis data stay as they are until you apply the import.",
    "Controlla l’anteprima e premi “Applica alla tabella di analisi”. La tabella e i dati da analizzare restano invariati fino all’applicazione."
  ],
  "読み込んだファイルの内容": [
    "Imported file contents",
    "Contenuto del file importato"
  ],
  "前の50行": [
    "Previous 50 rows",
    "50 righe precedenti"
  ],
  "次の50行": [
    "Next 50 rows",
    "50 righe successive"
  ],
  "グループ名の行": [
    "Group names row",
    "Riga dei nomi dei gruppi"
  ],
  "データ開始行": [
    "First data row",
    "Prima riga dei dati"
  ],
  "データ終了行": [
    "Last data row",
    "Ultima riga dei dati"
  ],
  "横軸の扱い": [
    "Horizontal axis",
    "Asse orizzontale"
  ],
  "A列の値を時間として使用": [
    "Use column A as time",
    "Usa la colonna A come tempo"
  ],
  "A列は行番号として扱い、0〜100%に設定": [
    "Treat column A as row numbers; use 0–100%",
    "Tratta la colonna A come indice di riga; usa 0–100%"
  ],
  "時間列なし（波形のみ）。横軸は0〜100%": [
    "No time column (waveforms only); use 0–100%",
    "Senza colonna del tempo (solo curve); usa 0–100%"
  ],
  "グループ名・解析する列を確認": [
    "Check group names and analysis columns",
    "Controlla i nomi dei gruppi e le colonne da analizzare"
  ],
  "グループ名のない列は最初は選択しません。平均・標準偏差などの集計列を含めず、解析に使う波形列を選んでください。同じグループ名に変更すると1つの群にまとまります。": [
    "Columns without group names are initially excluded. Select individual waveform columns, excluding summary columns such as means and standard deviations. Columns with the same group name form one group.",
    "Le colonne senza nome di gruppo sono inizialmente escluse. Seleziona le curve individuali, escludendo medie e deviazioni standard. Le colonne con lo stesso nome formano un unico gruppo."
  ],
  "変更するグループ": [
    "Group to rename",
    "Gruppo da rinominare"
  ],
  "新しいグループ名": [
    "New group name",
    "Nuovo nome del gruppo"
  ],
  "例：条件A": [
    "Example: Condition A",
    "Esempio: Condizione A"
  ],
  "グループ名を一括変更": [
    "Rename group columns",
    "Rinomina le colonne del gruppo"
  ],
  "解析に使用": [
    "Use in analysis",
    "Usa nell’analisi"
  ],
  "元ファイルの列": [
    "Source column",
    "Colonna di origine"
  ],
  "元ファイルの1行目（番号）": ["Source file: first-row ID", "File originale: ID della prima riga"],
  "元ファイルの2行目": ["Source file: second row", "Seconda riga del file originale"],
  "元ファイルの1行目": ["Source file: first row", "Prima riga del file originale"],
  "元のグループ名": [
    "Original group name",
    "Nome originale del gruppo"
  ],
  "解析で使うグループ名": [
    "Analysis group name",
    "Nome del gruppo nell’analisi"
  ],
  "行番号は元ファイルのプレビューに対応します。従来のColab用Excelはグループ名5行目・データ開始6行目を候補として設定します。名前の変更と列の選択は「解析用の表に反映」で適用され、元ファイルは変更しません。": [
    "Row numbers refer to the source preview. For legacy Colab Excel files, row 5 is suggested for group names and row 6 for data. Renaming and column selection take effect with “Apply to analysis table”. The original file is unchanged.",
    "I numeri di riga si riferiscono all’anteprima originale. Per i file Excel del precedente formato Colab vengono proposte la riga 5 per i nomi e la riga 6 per i dati. Nomi e selezioni vengono applicati con “Applica alla tabella di analisi”. Il file originale non viene modificato."
  ],
  "数式は再計算せず、ファイルに保存済みの計算結果を読み込みます。値が保存されていない数式セルは「#未計算」と表示します。": [
    "Formulas are not recalculated; cached values are read from the file. Formula cells without cached values appear as “#未計算” (not calculated).",
    "Le formule non vengono ricalcolate: si leggono i valori memorizzati nel file. Le celle senza valore salvato mostrano “#未計算” (non calcolato)."
  ],
  "解析用の表に反映": [
    "Apply to analysis table",
    "Applica alla tabella di analisi"
  ],
  "Excelの表をコピーし、左上のセルを選んで貼り付け": [
    "Copy the table from Excel and paste into the top-left cell",
    "Copia la tabella da Excel e incollala nella cella in alto a sinistra"
  ],
  "列を追加": [
    "Add column",
    "Aggiungi colonna"
  ],
  "行を追加": [
    "Add rows",
    "Aggiungi righe"
  ],
  "波形データ入力表": [
    "Waveform data input table",
    "Tabella di inserimento delle curve"
  ],
  "先頭列を時間として使う": [
    "Use first column as time",
    "Usa la prima colonna come tempo"
  ],
  "データ未入力": [
    "No data entered",
    "Nessun dato inserito"
  ],
  "時間列を使わない場合は、横軸を0〜100%に設定します。": [
    "Without a time column, the horizontal axis is set to 0–100%.",
    "Senza una colonna del tempo, l’asse orizzontale viene impostato su 0–100%."
  ],
  "まとめて貼り付ける入力欄を使う": [
    "Use the bulk paste box",
    "Usa il campo per incollare l’intera tabella"
  ],
  "スマートフォンなどでセルへの貼り付けが難しい場合に使えます。": [
    "Use this if pasting into cells is difficult, for example on a phone.",
    "Usa questo campo se è difficile incollare nelle celle, ad esempio su uno smartphone."
  ],
  "表全体の貼り付け欄": [
    "Paste the entire table here",
    "Incolla qui l’intera tabella"
  ],
  "入力表に反映": [
    "Apply to input table",
    "Applica alla tabella dei dati"
  ],
  "解析設定": [
    "Analysis settings",
    "Impostazioni dell’analisi"
  ],
  "検定方法": [
    "Statistical test",
    "Test statistico"
  ],
  "対応あり t検定": [
    "Paired t-test",
    "Test t per campioni appaiati"
  ],
  "Welchのt検定（対応なし）": [
    "Welch’s t-test (independent)",
    "Test t di Welch (campioni indipendenti)"
  ],
  "Studentのt検定（対応なし・等分散）": [
    "Student’s t-test (independent, equal variances)",
    "Test t di Student (campioni indipendenti, varianze uguali)"
  ],
  "一元配置ANOVA（対応なし・等分散）": [
    "One-way ANOVA (independent, equal variances)",
    "ANOVA a una via (campioni indipendenti, varianze uguali)"
  ],
  "比較するグループ": [
    "Groups to compare",
    "Gruppi da confrontare"
  ],
  "両群が同じ被験者順で並んでいる": [
    "Both groups have the same participant order",
    "I partecipanti sono nello stesso ordine nei due gruppi"
  ],
  "各群の左から1列目同士、2列目同士…をペアにします。": [
    "The first columns in both groups are paired, then the second columns, and so on.",
    "Si appaiano la prima colonna di ciascun gruppo, poi la seconda, e così via."
  ],
  "有意水準 α": [
    "Significance level α",
    "Livello di significatività α"
  ],
  "事後比較を行う（Bonferroni補正）": [
    "Run post hoc comparisons (Bonferroni correction)",
    "Esegui confronti post hoc (correzione di Bonferroni)"
  ],
  "ANOVAが有意な場合に、全ペアを両側・等分散t検定で比較します。群間の多重比較はα / 比較数で補正します。": [
    "If ANOVA is significant, all group pairs are compared using two-tailed, equal-variance t-tests. Between-pair multiplicity is corrected using α / number of comparisons.",
    "Se l’ANOVA è significativa, si confrontano tutte le coppie con test t bilaterali a varianze uguali. Si applica la correzione α / numero di confronti."
  ],
  "SPMの事後比較は近似的手法です。": [
    "SPM post hoc comparisons are approximate.",
    "I confronti post hoc SPM sono approssimativi."
  ],
  "公式説明": [
    "Official explanation",
    "Spiegazione ufficiale"
  ],
  "グラフの表示設定": [
    "Plot settings",
    "Impostazioni dei grafici"
  ],
  "タイトル": [
    "Title",
    "Titolo"
  ],
  "横軸ラベル": [
    "Horizontal axis label",
    "Etichetta dell’asse orizzontale"
  ],
  "縦軸ラベル": [
    "Vertical axis label",
    "Etichetta dell’asse verticale"
  ],
  "ラベルをグラフに反映": [
    "Apply labels to plots",
    "Applica le etichette ai grafici"
  ],
  "解析後もラベルを変更できます。各グラフの「縦軸を調整」で範囲・目盛り間隔を設定できます。": [
    "Labels can also be changed after analysis. Use “Adjust vertical axis” on each plot to set limits and tick spacing.",
    "Le etichette possono essere modificate anche dopo l’analisi. Usa “Regola l’asse verticale” per impostare limiti e intervalli delle tacche."
  ],
  "SPM解析を実行": [
    "Run SPM analysis",
    "Esegui l’analisi SPM"
  ],
  "解析を中止": [
    "Cancel analysis",
    "Annulla l’analisi"
  ],
  "初回の解析ではエンジンの読み込みに時間がかかります。インターネット接続が必要です。": [
    "The first analysis takes time to load the engine. An internet connection is required.",
    "La prima analisi richiede tempo per caricare il motore. È necessaria una connessione Internet."
  ],
  "解析結果": [
    "Analysis results",
    "Risultati dell’analisi"
  ],
  "未解析": [
    "Not analyzed",
    "Analisi non eseguita"
  ],
  "波形の比較を、ここから。": [
    "Start comparing waveforms.",
    "Inizia a confrontare le curve."
  ],
  "表にデータを貼り付け、解析を実行してください。": [
    "Paste data into the table and run the analysis.",
    "Incolla i dati nella tabella ed esegui l’analisi."
  ],
  "平均波形とSPM統計量、有意区間を表示します。": [
    "View mean waveforms, SPM statistics and significant intervals.",
    "Visualizza curve medie, statistiche SPM e intervalli significativi."
  ],
  "サンプルで入力を試す": [
    "Try input with sample data",
    "Prova l’inserimento con dati di esempio"
  ],
  "SPM解析について・参考情報": [
    "About SPM analysis and resources",
    "Informazioni sull’analisi SPM e risorse"
  ],
  "項目を開くと、解析の考え方や公式ドキュメントを確認できます。": [
    "Expand a section to learn about the analysis and access official documentation.",
    "Apri una sezione per conoscere l’analisi e consultare la documentazione ufficiale."
  ],
  "SPM1Dとは？ 公式サイト・解説": [
    "What is SPM1D? Official website and introduction",
    "Che cos’è SPM1D? Sito ufficiale e introduzione"
  ],
  "SPM（Statistical Parametric Mapping）は、時間などに沿って連続する波形を対象に統計的な推論を行う手法です。spm1dは、1次元のSPM解析を行うオープンソースのソフトウェアです。": [
    "SPM (Statistical Parametric Mapping) is a method for statistical inference on continuous waveforms, such as time series. spm1d is open-source software for one-dimensional SPM analysis.",
    "SPM (Statistical Parametric Mapping) è un metodo di inferenza statistica per curve continue, ad esempio nel tempo. spm1d è un software open source per l’analisi SPM unidimensionale."
  ],
  "例えば、歩行周期に沿った関節角度や床反力の波形を比較できます。各時点のt値・F値から統計量の波形を求め、ランダム場理論に基づいて波形全体に対する有意性を評価します。": [
    "For example, you can compare joint angles or ground reaction forces across the gait cycle. The t- or F-values at each point form a statistic continuum; random field theory is used to assess significance across the whole waveform.",
    "Ad esempio, si possono confrontare angoli articolari o forze di reazione al suolo durante il ciclo del passo. I valori t o F a ogni istante formano una curva statistica; la teoria dei campi aleatori permette di valutare la significatività sull’intera curva."
  ],
  "SPM1D公式サイト — https://spm1d.org/": [
    "Official SPM1D website — https://spm1d.org/",
    "Sito ufficiale SPM1D — https://spm1d.org/"
  ],
  "公式ドキュメント（Python・英語）": [
    "Official documentation (Python, English)",
    "Documentazione ufficiale (Python, in inglese)"
  ],
  "1次元波形の統計検定：考え方と解析例（英語）": [
    "Statistical testing of 1D waveforms: principles and examples (English)",
    "Test statistici per curve 1D: principi ed esempi (in inglese)"
  ],
  "外部リンクは新しいタブで開きます。": [
    "External links open in a new tab.",
    "I link esterni si aprono in una nuova scheda."
  ],
  "このアプリで使える検定と、データの準備": [
    "Available tests and data preparation",
    "Test disponibili e preparazione dei dati"
  ],
  "対応ありt検定：": [
    "Paired t-test: ",
    "Test t per campioni appaiati: "
  ],
  "同じ被験者の2条件を比較します。両群の列数をそろえ、同じ被験者順に並べてください。": [
    "Compare two conditions in the same participants. Use the same number of columns in both groups, in matching participant order.",
    "Confronta due condizioni negli stessi partecipanti. Usa lo stesso numero di colonne nei due gruppi e lo stesso ordine dei partecipanti."
  ],
  "Welchのt検定：": [
    "Welch’s t-test: ",
    "Test t di Welch: "
  ],
  "異なる被験者からなる2群を比較します。群間で分散が等しいことを前提としません。": [
    "Compare two groups of different participants without assuming equal variances between groups.",
    "Confronta due gruppi di partecipanti diversi senza assumere varianze uguali tra i gruppi."
  ],
  "Studentのt検定：": [
    "Student’s t-test: ",
    "Test t di Student: "
  ],
  "異なる被験者からなる2群を、等分散を仮定して比較します。": [
    "Compare two groups of different participants, assuming equal variances.",
    "Confronta due gruppi di partecipanti diversi assumendo varianze uguali."
  ],
  "一元配置ANOVA：": [
    "One-way ANOVA: ",
    "ANOVA a una via: "
  ],
  "独立した3群以上を、等分散を仮定して比較します。このアプリでは反復測定ANOVAには対応していません。": [
    "Compare three or more independent groups, assuming equal variances. This app does not support repeated-measures ANOVA.",
    "Confronta tre o più gruppi indipendenti assumendo varianze uguali. Questa applicazione non supporta l’ANOVA per misure ripetute."
  ],
  "各列には1人・1観測の波形を入力し、同じ行が同じ時点・動作局面を表すようにそろえてください。同じ被験者の複数試行を、独立した被験者として数えないようにします。必要な時間正規化や動作局面の位置合わせは、解析前に行ってください。": [
    "Enter one participant or observation per column and align rows to the same time point or movement phase. Do not count repeated trials from one participant as independent participants. Perform any time normalization or phase alignment before analysis.",
    "Inserisci un partecipante o un’osservazione per colonna e allinea le righe allo stesso istante o fase del movimento. Non trattare prove ripetute dello stesso partecipante come partecipanti indipendenti. Esegui la normalizzazione temporale e l’allineamento delle fasi prima dell’analisi."
  ],
  "パラメトリックSPMでは、残差の正規性など、選択した統計モデルの仮定を確認する必要があります。対応ありt検定では被験者ごとの条件差を対象に考えます。このアプリは正規性の検定や前提条件の自動診断を行いません。": [
    "Parametric SPM requires checking the assumptions of the selected statistical model, including residual normality. For a paired t-test, consider the within-participant differences. This app does not test normality or automatically check model assumptions.",
    "La SPM parametrica richiede la verifica delle ipotesi del modello statistico, inclusa la normalità dei residui. Nel test t appaiato si considerano le differenze entro partecipante. L’applicazione non verifica la normalità né controlla automaticamente le ipotesi del modello."
  ],
  "解析結果の読み方：閾値・有意区間・信頼区間": [
    "Reading results: thresholds, significant intervals and confidence intervals",
    "Interpretare i risultati: soglie, intervalli significativi e intervalli di confidenza"
  ],
  "SPM統計量と閾値：": [
    "SPM statistics and thresholds: ",
    "Statistiche SPM e soglie: "
  ],
  "t値・F値の波形と、設定した有意水準αに対応する閾値を表示します。t検定は両側検定です。波形上の時点ごとに独立した検定を繰り返す方法とは異なり、波形全体を対象に推論します。": [
    "The t- or F-statistic continuum is displayed with the threshold for your significance level α. All t-tests are two-tailed. Inference concerns the whole waveform rather than independent tests repeated at each time point.",
    "La curva della statistica t o F viene mostrata insieme alla soglia del livello di significatività α scelto. Tutti i test t sono bilaterali. L’inferenza riguarda l’intera curva e non test indipendenti ripetuti a ogni istante."
  ],
  "有意区間（クラスター）：": [
    "Significant intervals (clusters): ",
    "Intervalli significativi (cluster): "
  ],
  "統計量が閾値を超えて連続する区間です。区間のp値はクラスターに対する値であり、区間内の各時点のp値ではありません。境界は推定値なので、差の発生時刻を厳密に確定するものとしては扱わないでください。": [
    "These are continuous intervals where the statistic exceeds the threshold. A cluster p-value applies to the cluster, not to each time point within it. Boundaries are estimates and should not be treated as exact onset times for a difference.",
    "Sono intervalli continui in cui la statistica supera la soglia. Il valore p si riferisce al cluster, non a ogni singolo istante al suo interno. I limiti sono stimati e non definiscono esattamente l’istante di comparsa di una differenza."
  ],
  "平均波形と95%信頼区間：": [
    "Mean waveforms and 95% confidence intervals: ",
    "Curve medie e intervalli di confidenza al 95%: "
  ],
  "表示する信頼区間は各時点の平均に対する区間で、波形全体の同時信頼帯ではありません。信頼区間の重なりだけで有意差を判断せず、SPM解析結果を確認してください。": [
    "The intervals refer to the mean at each time point; they are not simultaneous confidence bands for the whole waveform. Use the SPM results to assess significance, rather than confidence interval overlap alone.",
    "Gli intervalli si riferiscono alla media a ogni istante e non sono bande di confidenza simultanee per l’intera curva. Valuta la significatività con i risultati SPM, non solo con la sovrapposizione degli intervalli di confidenza."
  ],
  "有意差がないことは、2群が同等であることの証明にはなりません。波形の差の大きさや研究上の意味も併せて評価してください。": [
    "A non-significant result does not establish equivalence between groups. Also consider the size and scientific relevance of waveform differences.",
    "Un risultato non significativo non dimostra l’equivalenza tra gruppi. Valuta anche l’entità delle differenze e la loro rilevanza scientifica."
  ],
  "公式ドキュメント：解析出力の説明（英語・新しいタブ）": [
    "Official documentation: test outputs (English, new tab)",
    "Documentazione ufficiale: risultati dei test (in inglese, nuova scheda)"
  ],
  "ANOVAの事後比較と、研究報告に残す情報": [
    "ANOVA post hoc comparisons and reporting",
    "Confronti post hoc ANOVA e informazioni da riportare"
  ],
  "ANOVAが有意でも、どの群の組み合わせに差があるかは別途確認が必要です。このアプリでは、ANOVAが有意な場合に全ペアを等分散・両側t検定で比較し、群間の多重比較をBonferroni法（α / 比較数）で補正できます。": [
    "A significant ANOVA does not identify which group pairs differ. If ANOVA is significant, this app can compare all pairs with two-tailed, equal-variance t-tests and apply Bonferroni correction (α / number of comparisons).",
    "Un’ANOVA significativa non identifica quali coppie differiscono. Se l’ANOVA è significativa, l’applicazione può confrontare tutte le coppie con test t bilaterali a varianze uguali e applicare la correzione di Bonferroni (α / numero di confronti)."
  ],
  "SPMの事後比較では、ペアごとに平滑性を推定することによる妥当性の制約が公式に説明されています。主解析との整合性を確認し、報告時にはこの制約を明記してください。": [
    "The official documentation describes validity limitations caused by estimating smoothness separately for each post hoc pair. Check consistency with the main analysis and state these limitations when reporting results.",
    "La documentazione ufficiale descrive i limiti di validità dovuti alla stima separata della regolarità per ogni coppia post hoc. Verifica la coerenza con l’analisi principale e dichiara questi limiti nel riportare i risultati."
  ],
  "公式ドキュメント：ANOVA事後比較の方法と制約（英語・新しいタブ）": [
    "Official documentation: ANOVA post hoc methods and limitations (English, new tab)",
    "Documentazione ufficiale: metodi e limiti dei confronti post hoc ANOVA (in inglese, nuova scheda)"
  ],
  "研究報告には、各群の被験者数、対応の有無、前処理・時間正規化の方法、解析範囲、検定方法、有意水準、事後比較の補正方法、使用したspm1dのバージョン、SPM閾値、有意区間とp値を残してください。このアプリでは、入力・設定・解析結果をJSONとして保存できます。": [
    "Report group sample sizes, pairing, preprocessing and time normalization, analysis domain, test, significance level, post hoc correction, spm1d version, SPM thresholds, significant intervals and p-values. This app can export inputs, settings and results as JSON.",
    "Riporta numerosità dei gruppi, appaiamento, pre-elaborazione e normalizzazione temporale, dominio analizzato, test, livello di significatività, correzione post hoc, versione di spm1d, soglie SPM, intervalli significativi e valori p. L’applicazione permette di salvare dati, impostazioni e risultati in JSON."
  ],
  "入力データはサーバーへ送信・保存しません。ページを閉じると消去されます。": [
    "Input data are not sent to or stored on a server. They are cleared when you close the page.",
    "I dati inseriti non vengono inviati né salvati su un server. Vengono eliminati alla chiusura della pagina."
  ],
  "行": [
    "Row",
    "Riga"
  ],
  "時間・行番号": [
    "Time / row number",
    "Tempo / indice di riga"
  ],
  "（空欄）": [
    "(blank)",
    "(vuoto)"
  ],
  "横軸に使用": [
    "Used for horizontal axis",
    "Usato per l’asse orizzontale"
  ],
  "グループ名を入力": [
    "Enter a group name",
    "Inserisci un nome di gruppo"
  ],
  "解析する波形列が選択されていません。": [
    "No waveform columns are selected for analysis.",
    "Nessuna colonna di curve selezionata per l’analisi."
  ],
  "新しいグループ名を入力してください。": [
    "Enter a new group name.",
    "Inserisci un nuovo nome per il gruppo."
  ],
  "ファイルを読み込んでいます…": [
    "Reading file…",
    "Lettura del file…"
  ],
  "Excel（.xlsx / .xls）またはCSV・TSV・TXT・JSONを選んでください。": [
    "Choose an Excel (.xlsx / .xls), CSV, TSV, TXT or JSON file.",
    "Scegli un file Excel (.xlsx / .xls), CSV, TSV, TXT o JSON."
  ],
  "20 MB以下のファイルを選んでください。": [
    "Choose a file no larger than 20 MB.",
    "Scegli un file di dimensioni non superiori a 20 MB."
  ],
  "Excel読み込み機能を起動できませんでした。ページを再読み込みしてください。": [
    "The Excel reader could not start. Reload the page.",
    "Impossibile avviare il lettore Excel. Ricarica la pagina."
  ],
  "Excel形式を確認できません。Excelで.xlsx形式に保存し直してください。": [
    "The Excel format could not be recognized. Save the file again as .xlsx in Excel.",
    "Formato Excel non riconosciuto. Salva nuovamente il file in formato .xlsx con Excel."
  ],
  "シートがありません。": [
    "No sheets found.",
    "Nessun foglio trovato."
  ],
  "読み込んだデータを下の表で確認し、解析設定を選んでください。": [
    "Check the imported data in the table below and choose your analysis settings.",
    "Controlla i dati importati nella tabella sottostante e scegli le impostazioni dell’analisi."
  ],
  "グループ名を入力してください。": [
    "Enter group names.",
    "Inserisci i nomi dei gruppi."
  ],
  "再解析が必要": [
    "Reanalysis required",
    "Ripetere l’analisi"
  ],
  "データまたは設定を変更しました。解析を再実行してください。": [
    "Data or settings have changed. Run the analysis again.",
    "Dati o impostazioni modificati. Esegui nuovamente l’analisi."
  ],
  "入力できる上限は2001時点・200波形列（時間列込み201列）です。": [
    "The limit is 2,001 time points and 200 waveform columns (201 including time).",
    "Il limite è di 2.001 istanti e 200 colonne di curve (201 inclusa la colonna del tempo)."
  ],
  "サンプルは動作確認用の合成データです。検定方法を選んで解析できます。": [
    "The sample contains synthetic data for demonstration. Choose a test to run an analysis.",
    "L’esempio contiene dati sintetici dimostrativi. Scegli un test per eseguire l’analisi."
  ],
  "解析を実行しています…": [
    "Running analysis…",
    "Analisi in corso…"
  ],
  "解析を中止しました。": [
    "Analysis canceled.",
    "Analisi annullata."
  ],
  "同じ被験者の2条件を比較します。両側検定です。": [
    "Compare two conditions in the same participants using a two-tailed test.",
    "Confronta due condizioni negli stessi partecipanti con un test bilaterale."
  ],
  "独立した2群を比較します。等分散を仮定しない両側検定です。": [
    "Compare two independent groups using a two-tailed test without assuming equal variances.",
    "Confronta due gruppi indipendenti con un test bilaterale senza assumere varianze uguali."
  ],
  "独立した2群を比較します。等分散を仮定する両側検定です。": [
    "Compare two independent groups using a two-tailed test assuming equal variances.",
    "Confronta due gruppi indipendenti con un test bilaterale assumendo varianze uguali."
  ],
  "独立した3群以上を比較します。反復測定ANOVAには対応していません。": [
    "Compare three or more independent groups. Repeated-measures ANOVA is not supported.",
    "Confronta tre o più gruppi indipendenti. L’ANOVA per misure ripetute non è supportata."
  ],
  "データ入力をすべてクリアしました。": [
    "All input data have been cleared.",
    "Tutti i dati inseriti sono stati eliminati."
  ],
  "グループ名と3時点以上の波形データを入力してください。": [
    "Enter group names and at least three time points of waveform data.",
    "Inserisci i nomi dei gruppi e almeno tre istanti di dati delle curve."
  ],
  "t検定では異なる2群、ANOVAでは3群以上を選んでください。": [
    "Select two different groups for a t-test, or at least three groups for ANOVA.",
    "Seleziona due gruppi diversi per un test t o almeno tre gruppi per l’ANOVA."
  ],
  "両群が同じ被験者順に並んでいることを確認し、チェックを入れてください。": [
    "Confirm that both groups have the same participant order and tick the checkbox.",
    "Verifica che i partecipanti siano nello stesso ordine nei due gruppi e seleziona la casella."
  ],
  "解析中": [
    "Analyzing",
    "Analisi in corso"
  ],
  "解析を完了できませんでした。": [
    "The analysis could not be completed.",
    "Impossibile completare l’analisi."
  ],
  "要確認": [
    "Check required",
    "Verifica necessaria"
  ],
  "解析エンジンを起動できませんでした。インターネット接続を確認して再実行してください。": [
    "The analysis engine could not start. Check your internet connection and try again.",
    "Impossibile avviare il motore di analisi. Controlla la connessione Internet e riprova."
  ],
  "この検定では有意区間は検出されませんでした。": [
    "No significant intervals were detected in this test.",
    "Questo test non ha rilevato intervalli significativi."
  ],
  "開始": [
    "Start",
    "Inizio"
  ],
  "終了": [
    "End",
    "Fine"
  ],
  "補正後クラスターp値": [
    "Adjusted cluster p-value",
    "Valore p del cluster corretto"
  ],
  "クラスターp値": [
    "Cluster p-value",
    "Valore p del cluster"
  ],
  "SVGを保存": [
    "Save SVG",
    "Salva SVG"
  ],
  "PNGを保存": [
    "Save PNG",
    "Salva PNG"
  ],
  "解析完了": [
    "Analysis complete",
    "Analisi completata"
  ],
  "有意差が検出されました": [
    "A significant difference was detected",
    "È stata rilevata una differenza significativa"
  ],
  "有意差は検出されませんでした": [
    "No significant difference was detected",
    "Non è stata rilevata alcuna differenza significativa"
  ],
  "カラーに切替": [
    "Switch to color",
    "Passa a colori"
  ],
  "モノクロに切替": [
    "Switch to monochrome",
    "Passa al monocromatico"
  ],
  "横棒は有意区間。* p < 0.05、** p < 0.01（事後比較はBonferroni補正後p値）。有意水準0.10でp ≥ 0.05の場合はp値を表示します。": [
    "Horizontal bars mark significant intervals: * p < 0.05, ** p < 0.01 (Bonferroni-adjusted p-values for post hoc tests). At α = 0.10, p-values ≥ 0.05 are shown numerically.",
    "Le barre orizzontali indicano gli intervalli significativi: * p < 0,05, ** p < 0,01 (valori p corretti con Bonferroni per i test post hoc). Con α = 0,10, i valori p ≥ 0,05 vengono mostrati numericamente."
  ],
  "有意区間": [
    "Significant intervals",
    "Intervalli significativi"
  ],
  "開始・終了は四捨五入した整数で表示します。グラフの有意区間とCSV・JSONには元の精度の値を使用します。": [
    "Start and end points are displayed as rounded integers. Plots and CSV/JSON exports retain the original precision.",
    "Inizio e fine sono mostrati come interi arrotondati. Grafici ed esportazioni CSV/JSON mantengono la precisione originale."
  ],
  "ANOVAが有意でないため、事後比較は実行していません。": [
    "Post hoc comparisons were not run because ANOVA was not significant.",
    "I confronti post hoc non sono stati eseguiti perché l’ANOVA non era significativa."
  ],
  "事後比較は近似的手法です。比較ごとに平滑性を推定する制約があるため、主検定と合わせて解釈してください。Bonferroni補正はα / 全ペア数を使用しています。": [
    "Post hoc comparisons are approximate because smoothness is estimated separately for each comparison. Interpret them alongside the main test. Bonferroni correction uses α / total number of pairs.",
    "I confronti post hoc sono approssimativi perché la regolarità viene stimata separatamente per ogni confronto. Interpretali insieme al test principale. La correzione di Bonferroni usa α / numero totale di coppie."
  ],
  "結果表 CSV": [
    "Results table CSV",
    "Tabella dei risultati CSV"
  ],
  "データ・設定・結果 JSON": [
    "Data, settings and results JSON",
    "Dati, impostazioni e risultati JSON"
  ],
  "入力データ TSV": [
    "Input data TSV",
    "Dati inseriti TSV"
  ],
  "有意差が検出されないことは、同等性を意味しません。95%信頼区間の帯は同時信頼帯ではありません。": [
    "A non-significant result does not imply equivalence. The 95% confidence bands are not simultaneous confidence bands.",
    "Un risultato non significativo non implica equivalenza. Le bande di confidenza al 95% non sono bande simultanee."
  ],
  "縦軸を調整": [
    "Adjust vertical axis",
    "Regola l’asse verticale"
  ],
  "空欄は自動。データの範囲に0を含む場合は、0の目盛りを必ず表示します。表示の変更に再解析は不要です。": [
    "Leave blank for automatic settings. A zero tick is always shown when the data span zero. Display changes do not require reanalysis.",
    "Lascia vuoto per le impostazioni automatiche. Se i dati includono lo zero, viene sempre mostrata la tacca dello zero. Le modifiche alla visualizzazione non richiedono una nuova analisi."
  ],
  "最小値": [
    "Minimum",
    "Minimo"
  ],
  "最大値": [
    "Maximum",
    "Massimo"
  ],
  "目盛り間隔": [
    "Tick spacing",
    "Intervallo delle tacche"
  ],
  "適用": [
    "Apply",
    "Applica"
  ],
  "自動に戻す": [
    "Reset to automatic",
    "Ripristina automatico"
  ],
  "PNGを保存できませんでした。SVG形式で保存してください。": [
    "Could not save PNG. Save as SVG instead.",
    "Impossibile salvare il PNG. Salva in formato SVG."
  ],
  "グループ名の行と、3時点以上のデータが必要です。": [
    "A group names row and at least three time points are required.",
    "Sono necessari una riga con i nomi dei gruppi e almeno tre istanti."
  ],
  "各データ列の先頭行にグループ名を入力してください。": [
    "Enter a group name in the first row of each data column.",
    "Inserisci un nome di gruppo nella prima riga di ogni colonna di dati."
  ],
  "表の列数がそろっていません。空欄を確認してください。": [
    "The table has inconsistent column counts. Check for blanks.",
    "Il numero di colonne non è uniforme. Controlla le celle vuote."
  ],
  "データに空欄または数値以外の値があります。補間・除外は行っていません。": [
    "The data contain blanks or non-numeric values. No interpolation or exclusion is performed.",
    "I dati contengono celle vuote o valori non numerici. Non vengono eseguite interpolazioni o esclusioni."
  ],
  "NaN・無限大は使用できません。": [
    "NaN and infinite values are not allowed.",
    "Non sono ammessi valori NaN o infiniti."
  ],
  "時間列は等間隔かつ昇順にしてください。自動的な時間正規化は行いません。": [
    "Time values must be equally spaced and increasing. Time normalization is not performed automatically.",
    "I valori del tempo devono essere equidistanti e crescenti. La normalizzazione temporale non è automatica."
  ],
  "比較するグループを選び直してください。": [
    "Select the comparison groups again.",
    "Seleziona nuovamente i gruppi da confrontare."
  ],
  "未対応の検定です。": [
    "This test is not supported.",
    "Questo test non è supportato."
  ],
  "t検定は2群、ANOVAは3群以上を選択してください。": [
    "Select two groups for a t-test or at least three for ANOVA.",
    "Seleziona due gruppi per un test t o almeno tre per l’ANOVA."
  ],
  "有意水準は0より大きく0.5より小さい値にしてください。": [
    "The significance level must be greater than 0 and less than 0.5.",
    "Il livello di significatività deve essere maggiore di 0 e minore di 0,5."
  ],
  "各群に2列以上の独立した観測が必要です。": [
    "Each group needs at least two columns of independent observations.",
    "Ogni gruppo richiede almeno due colonne di osservazioni indipendenti."
  ],
  "対応ありt検定では両群の列数を同じにしてください。": [
    "For a paired t-test, both groups must have the same number of columns.",
    "Per un test t appaiato, i due gruppi devono avere lo stesso numero di colonne."
  ],
  "両群の列が同じ被験者順に並んでいることを確認してください。": [
    "Check that columns in both groups follow the same participant order.",
    "Verifica che le colonne dei due gruppi seguano lo stesso ordine dei partecipanti."
  ],
  "対応差の分散がゼロの時点があります。データを確認してください。": [
    "Paired differences have zero variance at some time points. Check the data.",
    "Le differenze appaiate hanno varianza nulla in alcuni istanti. Controlla i dati."
  ],
  "群内分散がゼロの時点があります。データを確認してください。": [
    "Within-group variance is zero at some time points. Check the data.",
    "La varianza entro gruppo è nulla in alcuni istanti. Controlla i dati."
  ],
  "統計量を計算できません。観測数・分散・波形を確認してください。": [
    "The statistics could not be computed. Check sample sizes, variances and waveforms.",
    "Impossibile calcolare le statistiche. Controlla numerosità, varianze e curve."
  ],
  "ファイルまたはシートにデータがありません。": [
    "The file or sheet contains no data.",
    "Il file o il foglio non contiene dati."
  ],
  "CSVの引用符の後に不正な文字があります。": [
    "Invalid characters follow a closing CSV quote.",
    "Caratteri non validi dopo le virgolette di chiusura nel CSV."
  ],
  "CSVの引用符が閉じられていません。": [
    "A CSV quoted field is not closed.",
    "Un campo CSV tra virgolette non è chiuso."
  ],
  "このシートは空です。別のシートを選んでください。": [
    "This sheet is empty. Choose another sheet.",
    "Questo foglio è vuoto. Scegli un altro foglio."
  ],
  "行番号を確認してください。グループ名の行より後に、データ開始行と終了行を指定します。": [
    "Check the row numbers. Data start and end rows must follow the group names row.",
    "Controlla i numeri di riga. La prima e l’ultima riga dei dati devono seguire quella dei nomi dei gruppi."
  ],
  "データを3時点以上選んでください。": [
    "Select at least three time points.",
    "Seleziona almeno tre istanti."
  ],
  "解析できるデータは2001時点までです。": [
    "Analysis supports up to 2,001 time points.",
    "L’analisi supporta fino a 2.001 istanti."
  ],
  "グループ名の行番号を確認してください。": [
    "Check the group names row number.",
    "Controlla il numero della riga dei nomi dei gruppi."
  ],
  "解析に使う波形列にチェックを入れてください。": [
    "Select the waveform columns to analyze.",
    "Seleziona le colonne delle curve da analizzare."
  ],
  "解析に使う各列にグループ名を入力してください。": [
    "Enter a group name for every analysis column.",
    "Inserisci un nome di gruppo per ogni colonna da analizzare."
  ],
  "列の選択を確認してください。": [
    "Check the column selection.",
    "Controlla la selezione delle colonne."
  ],
  "目盛り間隔は0より大きい数にしてください。": [
    "Tick spacing must be greater than zero.",
    "L’intervallo delle tacche deve essere maggiore di zero."
  ],
  "縦軸は最小値 < 最大値となる有限の数を指定してください。": [
    "Vertical axis limits must be finite numbers with minimum < maximum.",
    "I limiti dell’asse verticale devono essere numeri finiti con minimo < massimo."
  ],
  "データの範囲に0を含むため、縦軸も0を含む範囲にしてください。": [
    "The data span zero, so the vertical axis must include zero.",
    "I dati includono lo zero, quindi anche l’asse verticale deve includerlo."
  ],
  "目盛りが多すぎます。間隔を大きくしてください（最大100区間）。": [
    "Too many ticks. Increase the spacing (maximum 100 intervals).",
    "Troppe tacche. Aumenta l’intervallo (massimo 100 intervalli)."
  ],
  "解析エンジンを準備しています。初回は数分かかる場合があります…": [
    "Preparing the analysis engine. The first run may take a few minutes…",
    "Preparazione del motore di analisi. Il primo avvio può richiedere alcuni minuti…"
  ],
  "解析コードを読み込めませんでした。": [
    "Could not load the analysis code.",
    "Impossibile caricare il codice di analisi."
  ],
  "SPM解析を実行しています…": [
    "Running SPM analysis…",
    "Analisi SPM in corso…"
  ],
  "時間 (%)": [
    "Time (%)",
    "Tempo (%)"
  ],
  "A群": [
    "Group A",
    "Gruppo A"
  ],
  "B群": [
    "Group B",
    "Gruppo B"
  ],
  "C群": [
    "Group C",
    "Gruppo C"
  ],
  "{0}行 × {1}列": [
    "{0} rows × {1} columns",
    "{0} righe × {1} colonne"
  ],
  "{0}〜{1}行 / 全{2}行": [
    "Rows {0}–{1} / {2} total",
    "Righe {0}–{1} / {2} totali"
  ],
  "グループ名: {0}行目 / データ開始: {1}行目。プレビューで確認し、必要なら変更してください。": [
    "Group names: row {0} / First data: row {1}. Check the preview and adjust as needed.",
    "Nomi dei gruppi: riga {0} / Inizio dati: riga {1}. Controlla l’anteprima e modifica se necessario."
  ],
  "{0}列を解析に使用": [
    "Use column {0} in analysis",
    "Usa la colonna {0} nell’analisi"
  ],
  "{0}列のグループ名": [
    "Group name for column {0}",
    "Nome del gruppo della colonna {0}"
  ],
  "{0}列": [
    "{0} columns",
    "{0} colonne"
  ],
  "{0} の{1}列を「{2}」に変更しました。「解析用の表に反映」で適用してください。": [
    "Renamed {1} columns from “{0}” to “{2}”. Click “Apply to analysis table” to apply.",
    "Rinominate {1} colonne da “{0}” a “{2}”. Premi “Applica alla tabella di analisi”."
  ],
  "{0} · {1} · タブ区切り": [
    "{0} · {1} · Tab-separated",
    "{0} · {1} · Separato da tabulazioni"
  ],
  "{0} · {1} · セミコロン区切り": [
    "{0} · {1} · Semicolon-separated",
    "{0} · {1} · Separato da punti e virgola"
  ],
  "{0} · {1} · カンマ区切り": [
    "{0} · {1} · Comma-separated",
    "{0} · {1} · Separato da virgole"
  ],
  "{0} の選択範囲を反映しました。": [
    "Applied the selected range from {0}.",
    "Applicato l’intervallo selezionato da {0}."
  ],
  "{0} 波形列 / {1} 時点": [
    "{0} waveform columns / {1} time points",
    "{0} colonne di curve / {1} istanti"
  ],
  "グループ {0}": [
    "Group {0}",
    "Gruppo {0}"
  ],
  "有意区間ハイライト：{0}": [
    "Highlight significant intervals: {0}",
    "Evidenzia intervalli significativi: {0}"
  ],
  "{0} — 平均波形と95%信頼区間": [
    "{0} — Mean waveforms and 95% confidence intervals",
    "{0} — Curve medie e intervalli di confidenza al 95%"
  ],
  "事後比較: {0}": [
    "Post hoc: {0}",
    "Post hoc: {0}"
  ],
  "{0}比較 · 検定ごとのα = {1}": [
    "{0} comparisons · α per test = {1}",
    "{0} confronti · α per test = {1}"
  ],
  "{0}時点": [
    "{0} time points",
    "{0} istanti"
  ],
  "プレビューの上限は{0}行・{1}列です。必要なデータを別ファイルに分けてください。": [
    "The preview limit is {0} rows and {1} columns. Split the data into separate files.",
    "Il limite dell’anteprima è di {0} righe e {1} colonne. Suddividi i dati in file separati."
  ],
  "CSVは{0}行以下にしてください。": [
    "CSV files must have no more than {0} rows.",
    "I file CSV non devono superare {0} righe."
  ],
  "CSVは{0}列以下にしてください。": [
    "CSV files must have no more than {0} columns.",
    "I file CSV non devono superare {0} colonne."
  ],
  "このシートは{0}行・{1}列を超えています。不要な行・列を削除したファイルを使ってください。": [
    "This sheet exceeds {0} rows or {1} columns. Remove unnecessary rows or columns from the file.",
    "Questo foglio supera {0} righe o {1} colonne. Rimuovi le righe o colonne non necessarie dal file."
  ],
  "解析ライブラリからのメッセージ：": [
    "Messages from the analysis library:",
    "Messaggi della libreria di analisi:"
  ],
  "灰色の破線はSPMの臨界値です。波形の全時点に対する推論を行っています。": [
    "The gray dashed line is the SPM critical threshold. Inference covers all waveform time points.",
    "La linea tratteggiata grigia indica la soglia critica SPM. L’inferenza riguarda tutti gli istanti della curva."
  ],
  "赤の破線はSPMの臨界値です。波形の全時点に対する推論を行っています。": [
    "The red dashed line is the SPM critical threshold. Inference covers all waveform time points.",
    "La linea tratteggiata rossa indica la soglia critica SPM. L’inferenza riguarda tutti gli istanti della curva."
  ],
  "帯は各群の点ごとの95%信頼区間（Studentのt分布）。灰色の背景と横棒は主検定の有意区間です。": [
    "Bands show pointwise 95% confidence intervals for each group (Student’s t-distribution). The gray background and horizontal bars mark significant intervals in the main test.",
    "Le bande mostrano gli intervalli di confidenza puntuali al 95% per ogni gruppo (distribuzione t di Student). Lo sfondo grigio e le barre orizzontali indicano gli intervalli significativi del test principale."
  ],
  "帯は各群の点ごとの95%信頼区間（Studentのt分布）。灰色の背景と横棒は主検定の有意区間です。ANOVAの有意区間は、少なくとも1群が異なる区間を示します。": [
    "Bands show pointwise 95% confidence intervals for each group (Student’s t-distribution). The gray background and horizontal bars mark significant intervals in the main test. In ANOVA, these intervals indicate that at least one group differs.",
    "Le bande mostrano gli intervalli di confidenza puntuali al 95% per ogni gruppo (distribuzione t di Student). Lo sfondo grigio e le barre orizzontali indicano gli intervalli significativi del test principale. Per l’ANOVA, questi intervalli indicano che almeno un gruppo differisce."
  ],
  "帯は各群の点ごとの95%信頼区間（Studentのt分布）。黄色の背景と横棒は主検定の有意区間です。": [
    "Bands show pointwise 95% confidence intervals for each group (Student’s t-distribution). The yellow background and horizontal bars mark significant intervals in the main test.",
    "Le bande mostrano gli intervalli di confidenza puntuali al 95% per ogni gruppo (distribuzione t di Student). Lo sfondo giallo e le barre orizzontali indicano gli intervalli significativi del test principale."
  ],
  "帯は各群の点ごとの95%信頼区間（Studentのt分布）。黄色の背景と横棒は主検定の有意区間です。ANOVAの有意区間は、少なくとも1群が異なる区間を示します。": [
    "Bands show pointwise 95% confidence intervals for each group (Student’s t-distribution). The yellow background and horizontal bars mark significant intervals in the main test. In ANOVA, these intervals indicate that at least one group differs.",
    "Le bande mostrano gli intervalli di confidenza puntuali al 95% per ogni gruppo (distribuzione t di Student). Lo sfondo giallo e le barre orizzontali indicano gli intervalli significativi del test principale. Per l’ANOVA, questi intervalli indicano che almeno un gruppo differisce."
  ],
  "帯は各群の点ごとの95%信頼区間（Studentのt分布）。横棒は主検定の有意区間です。": [
    "Bands show pointwise 95% confidence intervals for each group (Student’s t-distribution). Horizontal bars mark significant intervals in the main test.",
    "Le bande mostrano gli intervalli di confidenza puntuali al 95% per ogni gruppo (distribuzione t di Student). Le barre orizzontali indicano gli intervalli significativi del test principale."
  ],
  "帯は各群の点ごとの95%信頼区間（Studentのt分布）。横棒は主検定の有意区間です。ANOVAの有意区間は、少なくとも1群が異なる区間を示します。": [
    "Bands show pointwise 95% confidence intervals for each group (Student’s t-distribution). Horizontal bars mark significant intervals in the main test. In ANOVA, these intervals indicate that at least one group differs.",
    "Le bande mostrano gli intervalli di confidenza puntuali al 95% per ogni gruppo (distribuzione t di Student). Le barre orizzontali indicano gli intervalli significativi del test principale. Per l’ANOVA, questi intervalli indicano che almeno un gruppo differisce."
  ],
  "平均波形と95%信頼区間": [
    "Mean waveforms and 95% confidence intervals",
    "Curve medie e intervalli di confidenza al 95%"
  ],
  "事後比較:": [
    "Post hoc:",
    "Post hoc:"
  ],
  "（グループ名未入力）": [
    "(group name missing)",
    "(nome del gruppo mancante)"
  ],
  "ファイルを選択": [
    "Choose file",
    "Scegli file"
  ],
  "選択されていません": [
    "No file selected",
    "Nessun file selezionato"
  ]
};
