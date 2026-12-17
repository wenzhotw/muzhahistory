# muzhahistory
木柵歷史

## 木柵，沿溪而上 · Muzha, A Journey Upstream

**[繁體中文看展](https://wenzhotw.github.io/muzhahistory/?lang=zh)　·　[Explore in English](https://wenzhotw.github.io/muzhahistory/?lang=en)**

![木柵河谷藝術復原圖 · A painted interpretation of the Muzha valley](dist/media/cover.webp)

製作人　政大日文系雙主修人工智慧　何則文

Produced by HO, Tse-Wen · Double major in Japanese and Artificial Intelligence, NCCU

## 看展

- [下載單檔離線版 HTML · Download the offline exhibition](https://github.com/wenzhotw/muzhahistory/raw/refs/heads/main/offline/Muzha.html)
- [下載完整網站與原始碼 · Download the project](https://github.com/wenzhotw/muzhahistory/archive/refs/heads/main.zip)
- 公開網站由 `gh-pages` 分支提供。原始碼與建置結果保存在 `main` 分支。根目錄的 `index.html` 使用 `dist/media/` 的圖檔與字型。
- 獨立部署的入口為 `dist/index.html`。另行部署到其他靜態主機時，將 `dist` 裡的 `index.html` 和 `media/` 一起放到網站根目錄，維持相對路徑。
- 離線觀展建議直接以桌面瀏覽器打開單檔版 HTML。互動、合成音效、插畫及史料圖版皆已內嵌，點開外部館藏連結才需要連線。部分手機的檔案預覽器會限制 JavaScript，手機上可使用網站版。
- 右上角可切換繁中和 EN。網址尾端加上 `?lang=en` 可直接以英文開展，加上 `?lang=zh` 則以繁體中文開始。也能指定展間，例如 `?lang=en#house`。
- 「目錄」可切換展間，也能減少動態效果。「聆聽」會開啟合成的溪水與鳥鳴。拖曳旋轉模型，雙指縮放，或使用放大與縮小鍵。移動到模型操作區後，也能使用鍵盤方向鍵。
- 建議先讀「十四大員的店」的四至，再到「屋簷下的生活」選街屋，對照「揭開屋頂」與「契約視圖」。接著到「古今地圖室」，對讀「渡船頭」和「新興」兩張接壤圖幅。

## 修改及重建

在本目錄使用 Python 3 執行下列指令，會更新根目錄的 `index.html` 和 `dist`，並產生離線單檔，不須連線安裝套件。

```sh
python3 build.py --single offline/Muzha.html
```

若需更新公開展覽，將新版 `dist/` 內的檔案同步到 `gh-pages` 分支根目錄，保留 `.nojekyll`。

- `src/exhibit.js` 含雙語展文、章節、史料圖說和介面。
- `src/threeviews.js` 產生地形、模型、航行場景及光影，優先採用 Three.js 與 WebGL 2。無法建立 WebGL 2 內容時，會改用同一份立體幾何資料在 CPU 繪圖，速度視裝置而定。
- `src/interact.js` 與 `src/start.js` 控制地圖、模型操作、序幕與音景。
- `src/layout.css` 和 `src/shell.html` 定義版面及網頁骨架。
- `src/assets/` 含圖版、字型子集、高程網格、程式庫、來源連結 `sources.json` 和授權文件。新加文字若缺少字形，會由系統字型補足。

## 考證與圖像

請保留展內「史料記載」「研究推定」「藝術復原」三種標示，以及圖資來源與授權說明。1871、1880 年清代輿圖單獨展示。六組古今對照使用日治初期堡圖或修訂年代未詳的舊地籍圖，無法據此認定清代產權。立體沙盤使用現代高程並放大高低差。船行濃縮自旅行記述，航線和長度為示意。街屋方位及鄰接關係取自店契錄文。插畫由生成式 AI 輔助繪製，房屋尺寸、細部與音景屬藝術詮釋。各件史料、地圖與字型之出處詳見展覽末段和隨附授權文件。

## Visiting and editing the exhibition

GitHub Pages serves the `gh-pages` branch. To update the live exhibition, copy the contents of `dist/` to that branch and keep `.nojekyll`. For other static hosting, publish the contents of `dist/` together, keeping the `media/` folder beside `index.html`. To rebuild the website and export an offline file, run the Python 3 command above. No package installation is required. The single HTML contains all media and code needed for the experience. External collection links require an internet connection.

Use the language switch or append `?lang=en`. Start with the shop deed, then visit **Under the eaves**. Compare the furnished shop with **Deed view**. Select **Listen** for the synthesized soundscape. Drag the models to rotate them, use the zoom buttons or pinch to zoom, and open the menu to reduce motion.

The exhibition distinguishes written records, interpretation and artistic reconstruction. The Qing maps are shown on their own. Later surveys and modern elevation help visitors read the valley but cannot establish historic property lines. The illustrated views, model details and compressed river journey interpret the surviving evidence. Keep the credits, source links and licenses with any adaptation.
