# EKROZ · Digital Garden

此版本保留原來的網頁設計，並加入 GitHub Pages + Pages CMS 相容的內容管理結構。
不需要 Node.js 建置或資料庫；每次 CMS 儲存內容時，會將檔案提交至 GitHub，GitHub Pages 會重新部署。

## 第一次發布

1. 登入 https://github.com ，建立自己的 GitHub Repository（建議名稱：`ekroz`；若使用免費 GitHub Pages，須為公開儲存庫）。
2. 解壓縮下載的 ZIP 檔，將解壓後所有檔案與資料夾放在 Repository 根目錄。尤其要保留隱藏檔 `.pages.yml` 和 `.nojekyll`。
3. 在 GitHub Repository 內開啟 Settings → Pages → Build and deployment。
4. Source 選 Deploy from a branch；Branch 選 main，目錄選 /(root)，然後按 Save。
5. 等待 GitHub 部署完成，以 Settings → Pages 顯示的網址為準。一般專案網址為 https://你的帳號.github.io/ekroz/ 。
6. 前往 https://app.pagescms.org/ ，使用自己的 GitHub 帳號登入。
7. 安裝 Pages CMS GitHub App 時，建議只授權這一個 ekroz Repository，然後選取專案及 main 分支。
8. Pages CMS 會讀取根目錄的 `.pages.yml`，顯示「首頁與網站設定」、「文字」、「織品」、「設計作品」及圖片管理。修改一筆內容並儲存，確認 GitHub 新增 commit、網站重新部署後的畫面正確。

備註：實際 Pages CMS 介面及 GitHub 帳號授權尚未完成；上方流程須在你的 GitHub 帳號上完成。
原 ChatGPT Sites 私人版本不受此移轉影響。

## 後台管理

- 首頁與網站設定：名稱、主標兩行、介紹、關於、點綴色。
- 文字：標題、日期、中文及英文摘要、視覺化富文字正文、封面與圖片相簿。
- 織品：上述欄位加上線材、工具與尺寸。
- 設計作品：編輯描述、封面與作品相簿。
- 排序：數值越小越前面；初始五則是 10、20、30、40、50。
- 首頁版面：自動、文字紙張、文字筆記、織圖示意、寬幅圖與右側圖等。
- 在網站顯示：可以從首頁隱藏資料，但**不代表私密**，公開 GitHub 仍可讀取內容與歷史紀錄。不適合在公開 repo 存放私人日記、未公開作品、帳密或個人資料。請另外保留私人草稿，只把準備公開的內容加入此專案。
- 每次儲存會提交新版本；可以利用 GitHub history 檢視版本歷史。GitHub Pages 部署需要等待，完成後重新整理網站。

## 檔案

- `index.html`、`style.css`、`app.js`：網站前端。
- `data/settings.json`：首頁設定。
- `data/writing.json`、`data/textiles.json`、`data/design.json`：內容。
- `images/`：網站使用的圖檔。圖片來源保留原版測試作品。
- `.pages.yml`：Pages CMS 設定。
- `.nojekyll`：使 GitHub Pages 直接提供靜態檔案。

## 本機測試

使用 VS Code 的 Live Server 或在根目錄執行 `python -m http.server 8000`，然後開啟 http://localhost:8000/ 。
不要直接雙擊 index.html，因為瀏覽器可能阻擋讀取 JSON。
圖片路徑以網站根目錄為準，也支援 GitHub Pages 的 /ekroz/ 子目錄。

## 官方文件

- GitHub Pages: https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site
- Pages CMS: https://pagescms.org/docs/quick-start/
- Pages CMS configuration: https://pagescms.org/docs/configuration/
