# 篮球技术统计系统

一个基于Web的篮球比赛技术统计工具，支持视频同步、实时记录球员数据。

## 功能特点

- 📹 **视频同步播放** - 本地视频播放，时间戳自动同步
- 🏀 **球员数据记录** - 得分、篮板、助攻、抢断、盖帽、失误
- 📊 **实时比分显示** - 主队vs客队实时比分
- 📁 **JSON导出** - 导出完整技术统计数据
- 💻 **响应式布局** - 适配各种屏幕尺寸

## 快速开始

### 本地使用

1. 克隆或下载本项目
2. 进入项目目录
3. 启动本地服务器：
   ```bash
   python -m http.server 8080
   ```
4. 浏览器访问 `http://localhost:8080`

### 部署到腾讯云服务器

#### 方法一：使用部署脚本（推荐）

**Windows用户：**
1. 编辑 `deploy.ps1`，将 `"你的服务器IP"` 改为你的腾讯云服务器IP
2. 右键PowerShell，选择"以管理员身份运行"
3. 进入项目目录，运行：
   ```powershell
   .\deploy.ps1
   ```

**Mac/Linux用户：**
1. 编辑 `deploy.sh`，将 `"你的服务器IP"` 改为你的腾讯云服务器IP
2. 运行：
   ```bash
   bash deploy.sh
   ```

#### 方法二：手动部署

1. **打包上传**
   ```bash
   zip -r basketball_stats.zip basketball_status/
   scp basketball_stats.zip root@你的服务器IP:/tmp/
   ```

2. **服务器配置**
   ```bash
   ssh root@你的服务器IP
   
   # 安装Nginx
   apt update
   apt install nginx unzip -y
   
   # 部署文件
   cd /tmp
   unzip basketball_stats.zip
   mv basketball_status /var/www/html
   
   # 启动Nginx
   systemctl start nginx
   systemctl enable nginx
   ```

3. **访问**
   - 浏览器访问 `http://你的服务器IP`

## 使用说明

### 1. 比赛设置
- 输入主队和客队名称
- 输入球员号码（用逗号分隔，如：1,2,3,4,5,6,7,8,9,10,11,12）
- 选择本地视频文件（支持20G大文件）
- 点击"开始记录"

### 2. 记录事件
- 点击球员号码选择球员
- 点击对应的事件按钮（+1, +2, +3, 前板, 后板, 助攻, 抢断, 盖帽, 失误）
- 事件自动带上视频当前时间戳
- 可以连续记录同一球员的多个事件

### 3. 导出数据
- 比赛结束后点击"导出JSON"
- 下载包含完整技术统计的文件

## 腾讯云配置注意事项

### 1. 安全组设置
确保腾讯云安全组放行了以下端口：
- **80端口** - HTTP访问（必须）
- **443端口** - HTTPS访问（可选）
- **22端口** - SSH连接（部署时需要）

设置路径：腾讯云控制台 -> 云服务器 -> 安全组 -> 入站规则

### 2. 服务器防火墙
```bash
# 查看防火墙状态
ufw status

# 放行80端口
ufw allow 80

# 或者关闭防火墙（测试环境）
ufw disable
```

### 3. 域名配置（可选）
如果有域名，可以在腾讯云DNS解析中添加A记录，指向服务器IP。

## 项目结构

```
basketball_status/
├── index.html          # 主页面
├── style.css           # 样式文件
├── app.js              # 核心逻辑
├── deploy.sh           # Linux/Mac部署脚本
├── deploy.ps1          # Windows部署脚本
└── README.md           # 说明文档
```

## 技术栈

- **前端**：HTML5, CSS3, JavaScript (ES6+)
- **视频播放**：HTML5 Video API
- **部署**：Nginx

## 浏览器支持

- Chrome 80+
- Firefox 75+
- Safari 13+
- Edge 80+

## 许可证

MIT License

## 联系方式

如有问题或建议，欢迎反馈！
