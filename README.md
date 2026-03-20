# 篮球技术统计系统 🏀

一个基于Web的篮球比赛技术统计工具，支持视频同步、实时记录球员数据。

![版本](https://img.shields.io/badge/version-v2026.03.09-blue)
![状态](https://img.shields.io/badge/status-稳定-green)

## ✨ 功能特点

- 📹 **视频同步播放** - 本地视频播放，时间戳自动同步，支持20G大文件
- 🎮 **视频控制** - 前进/后退1秒，倍速1.0x-2.0x，键盘快捷键
- 🏀 **球员数据记录** - 得分、篮板、助攻、抢断、盖帽、失误、犯规
- 📊 **实时比分显示** - 主队vs客队实时比分，节次管理
- 🔔 **犯规提醒** - 球员满5次犯规自动提示
- 📁 **JSON导出** - 导出完整技术统计数据
- 💾 **自动保存** - 每5分钟自动保存，页面关闭前自动保存
- 🌙 **夜间模式** - 护眼深色主题
- 📱 **响应式布局** - 适配各种屏幕尺寸

## 🚀 快速开始

### 本地使用

1. 进入项目目录
2. 双击 `start-local-server.bat` 或直接运行：
   ```bash
   python -m http.server 8080
   ```
3. 浏览器访问 http://localhost:8080

### 服务器部署

查看 [DEPLOY_TENCENT_CLOUD.md](DEPLOY_TENCENT_CLOUD.md) 获取详细部署教程。

快速部署：
```bash
# 在服务器上执行
bash server-setup.sh
```

## 📖 使用说明

### 1. 比赛设置
- 输入主队和客队名称
- 输入球员号码（用逗号分隔）
- 选择本地视频文件
- 点击"开始记录"

### 2. 记录事件
- 点击球员号码选择球员
- 点击对应的事件按钮记录
- 事件自动带上视频当前时间戳和节次
- 可以连续记录同一球员的多个事件

### 3. 视频控制
- **⏪ 1s** / **←键**：后退1秒
- **1s ⏩** / **→键**：前进1秒
- **空格键**：播放/暂停
- **倍速按钮**：切换播放速度

### 4. 查看事件
- 点击顶部"📋 事件"按钮查看所有记录
- 支持修改和删除事件

### 5. 导出数据
- 点击"导出JSON"下载完整统计数据

## 🔄 版本管理

本项目使用本地版本管理系统：

### 保存新版本
双击 `save-version.bat`，自动生成版本备份

### 恢复旧版本
双击 `restore-version.bat`，选择要恢复的版本

### 查看版本历史
查看 [VERSION_HISTORY.md](VERSION_HISTORY.md)

## 📂 项目结构

```
basketball_status/
├── index.html              # 主页面
├── style.css               # 样式文件
├── app.js                  # 核心逻辑
├── save-version.bat        # 保存版本脚本
├── restore-version.bat     # 恢复版本脚本
├── start-local-server.bat  # 启动本地服务器
├── server-setup.sh         # 服务器部署脚本
├── DEPLOY_TENCENT_CLOUD.md # 部署教程
├── VERSION_HISTORY.md      # 版本历史
└── README.md               # 本文件
```

## 🛠️ 技术栈

- **前端**：HTML5, CSS3, JavaScript (ES6+)
- **视频播放**：HTML5 Video API
- **部署**：Nginx / Python HTTP Server
- **版本管理**：本地脚本管理

## 🌐 浏览器支持

- Chrome 80+
- Firefox 75+
- Safari 13+
- Edge 80+

## 📝 注意事项

1. **视频文件**：大视频文件（20G+）可以正常加载，不需要上传到服务器
2. **数据存储**：比赛数据保存在浏览器localStorage中，建议定期导出JSON备份
3. **自动保存**：系统每5分钟自动保存，页面关闭前也会自动保存
4. **版本管理**：修改代码前建议先运行 `save-version.bat` 备份当前版本

## 🤝 贡献

欢迎提交Issue和Pull Request！

## 📄 许可证

MIT License

## 👨‍💻 作者

Eric Wang

---

**当前版本**: v2026.03.09  
**最后更新**: 2026-03-09
