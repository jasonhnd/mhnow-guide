# 版本紀錄

每個公開版本對應一次合併與一個 Git 標籤。日期採用 UTC，內容涵蓋網站、資料、文件與發佈流程。歷史版本請見 [GitHub Releases](https://github.com/jasonhnd/mhnow-guide/releases)。

## [0.1.0] - 2027-01-01

**開發預覽版**。官方體驗裝、漂移技能與部分實戰配裝仍有缺漏。詳見[版本路線圖](docs/ROADMAP.md)。

### 新增

- 在「資料說明」顯示手冊版本、資料基準日與版本紀錄連結。新增 `version.json` 的 `version` 欄位，保留 `commit`。
- 建立 Issue 表單、PR 範本、資料查證規則、版本測試和上線驗證流程。正式網域與 Pages 版本一致後才建立 Release。

### 收錄基準

- 延續既有 73 隻大型與 9 隻小型魔物、14 類武器、1,228 件裝備、257 筆實戰資料及 1,837 筆計時紀錄。不同資料集可能重疊，不能相加作為獨立狩獵次數。
- 以遷移後的 [3e02bb9](https://github.com/jasonhnd/mhnow-guide/commit/3e02bb9899619037b106a0d1688e78811f3a5d6e) 為起點。本版沿用原始配裝與素材資料，未重新查證所有既有紀錄。

關聯 [#1](https://github.com/jasonhnd/mhnow-guide/issues/1)
