# GitHub 新手使用指南（本项目）

## 1. 先理解四个动作
- `add`：把改动放进“待提交区”。
- `commit`：把待提交区保存成一个版本快照。
- `push`：把本地版本上传到 GitHub。
- `pull`：把 GitHub 最新版本拉到本地。

## 2. 分支怎么用
- `main`：稳定主分支，只放可发布内容。
- `feature/xxx`：功能开发分支，做完再合并回 `main`。

## 3. 每次开发的标准流程
1. 切到主分支并更新：
   ```bash
   git checkout main
   git pull origin main
   ```
2. 新建功能分支：
   ```bash
   git checkout -b feature/本次功能名
   ```
3. 开发并提交：
   ```bash
   git add -A
   git commit -m "feat: 功能说明"
   ```
4. 推送分支：
   ```bash
   git push -u origin feature/本次功能名
   ```
5. 合并回主分支：
   ```bash
   git checkout main
   git pull origin main
   git merge --no-ff feature/本次功能名
   git push origin main
   ```

## 4. 本项目一键同步脚本
- 使用方法：
  - 双击 `upload-to-github.bat`，会自动同步当前分支。
  - 也可命令行传提交信息：
    ```bash
    upload-to-github.bat feat: 更新统计规则
    ```
- 注意：脚本会对“当前分支”执行 `push -u origin 当前分支`，不会再写死推送 `main`。

## 5. 提交信息建议
- 新功能：`feat: ...`
- 修复问题：`fix: ...`
- 文档更新：`docs: ...`
- 工程维护：`chore: ...`

## 6. 发布版本（里程碑）
1. 在 `main` 上打标签：
   ```bash
   git tag -a v2026.03.25 -m "公开版阶段发布"
   ```
2. 推送标签：
   ```bash
   git push origin v2026.03.25
   ```

## 7. 常见报错与处理
- `failed to connect to github.com`：网络不通，稍后重试。
- `rejected`：远端更新比你新，先执行 `git pull` 再推送。
- `nothing to commit`：没有改动，无需提交。
