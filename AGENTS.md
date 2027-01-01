# 本庫工作規則

- 開始修改前，先搜尋或建立 GitHub Issue，記下範圍、驗收條件及證據。每項變動均須透過獨立分支與 PR，包含文件、內容、設定及回復。禁止直接推送 main。
- 保持網站與專案文件為繁體中文。查證遊戲內資料時閱讀 [docs/DATA.md](docs/DATA.md)，禁止自行補配裝或編造成績。
- 遵循 [CONTRIBUTING.md](CONTRIBUTING.md) 和 [版本規則](docs/ROADMAP.md)。同一 PR 只升一次版，更新套件、鎖定檔及 CHANGELOG。未通過穩定版驗收時維持 0.x。
- 執行 `npm test` 與 `npm run build`，在 PR 列明結果、預覽與限制。說明另起一行寫 `Closes #編號`。
- 待規定檢查成功並處理討論後再合併。依 [docs/RELEASE.md](docs/RELEASE.md) 確認主分支提交、雙站版本與標籤，不可將預覽成功視為正式部署完成。
