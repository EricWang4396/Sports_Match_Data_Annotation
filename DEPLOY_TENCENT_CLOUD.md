# 篮球技术统计系统 - 腾讯云部署教程

## 方式一：使用宝塔面板（推荐，最简单）

### 1. 购买腾讯云服务器
- 登录 https://console.cloud.tencent.com/
- 购买轻量应用服务器（推荐）或云服务器CVM
- 选择系统：Ubuntu 20.04 LTS 或 CentOS 8
- 配置：1核2G内存即可，带宽3Mbps以上

### 2. 安装宝塔面板

SSH登录服务器后执行：

```bash
# Ubuntu/Debian系统
wget -O install.sh http://download.bt.cn/install/install-ubuntu_6.0.sh && sudo bash install.sh

# CentOS系统
yum install -y wget && wget -O install.sh http://download.bt.cn/install/install_6.0.sh && sh install.sh
```

安装完成后会显示宝塔面板地址和登录信息，保存好！

### 3. 宝塔面板配置

1. 浏览器访问宝塔面板地址
2. 使用安装时提供的账号密码登录
3. 首次登录会提示安装环境，选择：**Nginx** + **PHP**（版本随意，纯静态不需要PHP）

### 4. 上传网站文件

#### 方法一：宝塔文件管理器
1. 宝塔面板 → 文件 → 进入 `/www/wwwroot/`
2. 创建目录，如 `basketball-stats`
3. 上传项目文件（打包成zip上传后解压）

#### 方法二：SFTP工具（如WinSCP）
1. 下载 WinSCP：https://winscp.net/
2. 连接服务器：IP + root密码
3. 上传文件到 `/www/wwwroot/basketball-stats/`

### 5. 添加网站

1. 宝塔面板 → 网站 → 添加站点
2. 域名：填写你的域名，或直接用服务器IP
3. 根目录：选择 `/www/wwwroot/basketball-stats/`
4. 点击提交

### 6. 配置完成

访问 `http://你的服务器IP` 或 `http://你的域名` 即可使用！

---

## 方式二：手动部署（适合技术用户）

### 1. 连接服务器

```bash
ssh root@你的服务器IP
```

### 2. 安装Nginx

```bash
# Ubuntu/Debian
apt update
apt install nginx -y

# CentOS
yum install epel-release -y
yum install nginx -y
```

### 3. 上传文件

```bash
# 创建网站目录
mkdir -p /var/www/html

# 本地打包上传（在本地执行）
zip -r basketball_stats.zip basketball_status/
scp basketball_stats.zip root@你的服务器IP:/tmp/

# 服务器解压
ssh root@你的服务器IP
cd /tmp
unzip basketball_stats.zip
mv basketball_status/* /var/www/html/
```

### 4. 配置Nginx

编辑配置文件：

```bash
nano /etc/nginx/sites-available/default
```

写入：

```nginx
server {
    listen 80 default_server;
    listen [::]:80 default_server;
    
    root /var/www/html;
    index index.html;
    
    server_name _;
    
    location / {
        try_files $uri $uri/ =404;
    }
    
    # 允许大文件上传
    client_max_body_size 100M;
}
```

### 5. 启动Nginx

```bash
# 测试配置
nginx -t

# 启动/重启
systemctl restart nginx
systemctl enable nginx
```

### 6. 访问网站

浏览器访问 `http://你的服务器IP`

---

## 方式三：使用腾讯云COS静态网站托管（最简单，但无后端）

### 1. 创建COS存储桶

1. 登录腾讯云控制台 → 对象存储COS
2. 创建存储桶
3. 地区选择离你最近的
4. 访问权限：公有读私有写

### 2. 开启静态网站

1. 进入存储桶 → 基础配置 → 静态网站
2. 开启静态网站
3. 索引文档：index.html
4. 错误文档：index.html

### 3. 上传文件

1. 进入存储桶 → 文件列表
2. 上传所有项目文件
3. 确保 index.html 在根目录

### 4. 访问网站

使用腾讯云提供的访问域名即可访问！

---

## 安全组配置（重要！）

无论哪种方式，都需要配置安全组放行端口：

1. 腾讯云控制台 → 云服务器 → 安全组
2. 入站规则添加：
   - **80端口** - HTTP（必须）
   - **443端口** - HTTPS（可选）
   - **22端口** - SSH（远程连接）
   - **8888端口** - 宝塔面板（如果用宝塔）

来源选择 `0.0.0.0/0` 表示允许所有IP访问

---

## 绑定域名（可选）

### 1. 购买域名
腾讯云或其他域名服务商购买

### 2. 添加解析
1. 域名管理 → DNS解析
2. 添加A记录：
   - 主机记录：@ 或 www
   - 记录值：你的服务器IP

### 3. 配置Nginx
修改Nginx配置中的 `server_name` 为你的域名：

```nginx
server_name www.yourdomain.com;
```

### 4. 申请SSL证书（HTTPS）

宝塔面板：
- 网站 → 设置 → SSL → 申请Let's Encrypt免费证书

手动：
```bash
apt install certbot python3-certbot-nginx -y
certbot --nginx -d yourdomain.com
```

---

## 更新网站

后续修改代码后更新：

```bash
# 重新打包上传
zip -r basketball_stats.zip basketball_status/
scp basketball_stats.zip root@你的服务器IP:/tmp/

# 服务器上执行
ssh root@你的服务器IP
cd /tmp
rm -rf /var/www/html/*
unzip basketball_stats.zip -d /var/www/html/
```

---

## 常见问题

### Q: 访问显示403错误？
A: 检查文件权限：
```bash
chown -R www-data:www-data /var/www/html
chmod -R 755 /var/www/html
```

### Q: 视频无法播放？
A: Nginx需要添加视频MIME类型，在nginx.conf中添加：
```nginx
types {
    video/mp4 mp4;
    video/webm webm;
}
```

### Q: 如何备份数据？
A: 由于使用localStorage存储在浏览器，建议：
1. 定期导出JSON备份
2. 或修改代码使用数据库存储

---

## 推荐方案

| 方案 | 难度 | 成本 | 适用场景 |
|------|------|------|----------|
| 宝塔面板 | ⭐⭐ | 低 | 新手，需要可视化界面 |
| 手动部署 | ⭐⭐⭐ | 低 | 有Linux基础的用户 |
| COS托管 | ⭐ | 极低 | 纯静态，不需要服务器 |

推荐使用 **宝塔面板**，部署简单，后续维护方便！
