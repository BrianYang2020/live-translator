# 即時字幕翻譯＋會議彙整

打開 https://brianyang2020.github.io/live-translator/ ，在「設定」貼上自己的 API Key 即可使用。

## 安裝成 App
- iPhone／iPad：用 Safari 打開 →「分享」→「加入主畫面」。
- Mac：Chrome 按網址列右側的安裝圖示；Safari 用選單「檔案 → 加入 Dock」。
- 推上新版後，App 下次打開就是新版；開著的 App 回到前景時會跳出「有新版本」提示。

## API Key 安全
- Key 只存在各裝置的瀏覽器（localStorage），只會直接送到 Anthropic／OpenAI／Google 官方 API，不會上傳到這個專案，也不會出現在下載檔或雲端備份裡。
- 頁面有 Content-Security-Policy，只允許連到上述 API 網域與 Google 登入、雲端硬碟。
- 建議給這個網頁另開一把專用 Key，並在各家後台設每月花費上限。

## 改版時
更新 index.html 裡的 `APP_VERSION`，已開著的 App 會靠它提示更新。
