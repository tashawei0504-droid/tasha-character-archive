# Tasha 的 AI 角色誌

靜態網站，發布來源為 `docs/`。修改 HTML、CSS、JavaScript 與素材後推送 main，由 GitHub Pages 自動發布。

## 協作
每次修改前先 git pull，較大修改使用分支與 Pull Request；不要強制推送。角色文案、圖片取景及連結以作者指示為準。影片需 muted autoplay loop playsinline，卡片與完整介紹同步更新。上傳 WebP 前確認動畫影格，禁止將動畫意外轉成靜態。

本機預覽：`python3 -m http.server 8000 --directory docs`

## 權利聲明
角色文案與素材在適用法律保護範圍內保留所有權利。公開儲存庫不另行授予轉載、改作或商用許可；平台條款及法定權利不受影響。需要使用請先聯絡作者。

## 發布
Settings → Pages：Deploy from a branch，main 分支 /docs。推送後至 Actions 查看 pages-build-deployment 結果。原 ChatGPT Sites 網址為獨立網站，不會自動同步。
