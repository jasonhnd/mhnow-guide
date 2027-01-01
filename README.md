# 獵人攻略手冊 · 魔物獵人 Now

繁體中文的非官方手機攻略手冊，收錄魔物圖鑑、武器操作、體驗裝備、強化素材與實戰紀錄。

- [開啟攻略手冊](https://mhnow.bnps.io/)
- [查看附有完整配裝的實戰紀錄](https://mhnow.bnps.io/?monsters=1&runs=full)

## 本機開發

使用 Node.js 22.12 以上的 22.x 版本或 Node.js 24，並安裝 npm。

```sh
npm ci
npx vite
```

## 建置與預覽

```sh
npm run build
npx vite preview
```

Cloudflare Pages 使用 `main` 分支，從儲存庫根目錄執行 `npm run build`，發佈目錄為 `dist`。

## 資料維護

體驗裝備請依遊戲內畫面逐項核對。未確認的裝備與漂移技能請保留缺漏，並將實戰分析與原始配裝分開。更新資料時請一併核對來源和相關連結。

本手冊與遊戲官方無隸屬關係。遊戲名稱、商標及圖像等素材的權利歸原權利人所有。

建置前會自動檢查魔物圖示、攻略封面、武器操作說明與實戰紀錄的資料關聯。這項檢查不會判定配裝或狩獵成績的真偽，仍需人工核對原始資料。

[Cloudflare Pages 站點](https://mhnow-guide.pages.dev/)

## 發佈驗證

可在提交前執行 `npm run check` 單獨檢查資料。推送至 `main` 後，請在 GitHub 查看該次提交的 Cloudflare Pages 檢查結果，並核對 Pages 正式部署的提交編號。

若首次建置成功，後續推送卻沒有觸發部署，請檢查 GitHub 的 Cloudflare Workers and Pages 應用程式是否已取得本儲存庫的存取權，以及 Pages 是否啟用正式分支的自動部署。

可比對[正式網域版本](https://mhnow.bnps.io/version.json)與 [Pages 版本](https://mhnow-guide.pages.dev/version.json) 的提交編號，確認網域實際提供的版本。
