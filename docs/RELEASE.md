# 發佈、查核與回復

## 發佈路徑

1. 在 Issue 確認範圍和驗收條件，於專用分支修改內容，依[版本規則](ROADMAP.md)更新版號與 CHANGELOG。日常功能優化及資料更新預設升小版本。只有完成產品里程碑的交付 PR 可升中版本。
2. PR 觸發[驗證工作流程](../.github/workflows/verify.yml)。GitHub 檢查資料、版本與建置。中版本還會核對主 Issue、GitHub Milestone 及 PR 驗收結果。Cloudflare Pages 產生分支預覽。核對預覽內容、解決討論，再合併至 main。
3. Cloudflare Pages 從儲存庫根目錄執行 `npm run build` 並發佈 `dist`。正式分支為 main。不要手動將預覽分支設成正式版本。
4. [版本發佈流程](../.github/workflows/release.yml)比對兩個公開網址的 `version.json`。只有版號與完整 Git SHA 皆相符，且提交仍是 main 最新版本時，才建立標籤及 Release。0.x 會標為預發行版。
5. 核對 [GitHub Actions](https://github.com/jasonhnd/mhnow-guide/actions)、[版本列表](https://github.com/jasonhnd/mhnow-guide/releases)及實際頁面。中版本確認雙站、標籤及 Release 均正確後才關閉對應的產品里程碑。上一版完成發佈前，請勿合併下一個 PR。

正式服務與預覽狀態分開管理。合併會啟動網站部署，Release 驗證失敗時不會自動撤回已上線的內容。

## 驗證方式

```sh
git fetch origin --tags
git switch main
git pull --ff-only
node scripts/verify-live.mjs
git tag --points-at HEAD
```

若工作目錄尚有修改，先完成分支作業或在乾淨目錄驗證。主分支的提交編號與 PR 分支編號可能不同，應以合併後的提交為準。

| 檢查 | 合格條件 |
| --- | --- |
| [正式網域](https://mhnow.bnps.io/version.json) 和 [Pages](https://mhnow-guide.pages.dev/version.json) | HTTPS 成功，兩處回傳的 version 與 commit 相同且符合 main |
| 網站資料說明 | 版本號與套件一致，資料日期獨立顯示 |
| 重要路徑 | 舊網址可開啟，裝備詳情與素材試算能操作 |
| GitHub | 標籤指向同一提交，Release 只包含本次變更，Issue 已關閉 |

## 故障處理

- **中版本驗證失敗**　先核對是否屬於日常工作。若是，依 main 改用小版本並同步套件、鎖定檔及更新紀錄。若是里程碑交付，補齊主 Issue 與逐項驗收結果，核對 Milestone 標題和狀態，再更新 PR 說明。
- **推送後沒有部署**　確認 GitHub 的 Cloudflare Workers and Pages 應用程式可存取本庫，Pages 的正式分支是 main，且自動部署已開啟。只授權必要儲存庫。
- **資料檢查失敗**　檢查日誌中的魔物代號、武器名稱與圖片路徑。修正原分支並重新推送，保留檢查。
- **站點版本不同**　核對 Pages 部署所用提交、正式網域綁定、DNS 與快取。等待兩處同步再重跑發佈工作，不要移動已存在的標籤。
- **部署成功但缺少 Release**　確認 main 未變，在 Actions 選擇失敗的工作重新執行。也可於 main 手動執行「版本發佈」。已存在的相同標籤與 Release 會保留。若標籤指向其他提交，先建立 Issue 調查。

## 回復演練與事故

1. 先開事故 Issue，記錄壞版、最後正常版本、影響範圍、網址及可重現步驟。保留驗證輸出，去除私人資料。
2. 從最新 main 建立修復分支。若使用 Squash 合併，可用 `git revert --no-commit <有問題的提交>` 還原功能差異。保留既有 CHANGELOG、工作流程及歷史版本，再依最新 main 版號遞增修訂版。
3. 以新的 PR 連結事故 Issue，加入回歸測試和回復證據。若涉及收藏格式，先確認舊版可讀取新資料。
4. 完成預覽、合併、雙站版本驗證及實際手機操作。事故 Issue 補記原因、修復版本和防止復發的措施。

保留舊版標籤與發佈紀錄。舊站是遷移時的獨立備份，不會跟隨這個倉庫更新。
