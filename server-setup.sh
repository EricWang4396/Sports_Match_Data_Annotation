#!/bin/bash

# 篮球技术统计系统 - 服务器部署脚本
# 在腾讯云服务器上执行此脚本

echo "========================================"
echo "  篮球技术统计系统 - 服务器部署"
echo "========================================"
echo ""

# 1. 安装Nginx
echo "[1/5] 安装Nginx..."
apt update
apt install nginx unzip -y

# 2. 移动网站文件
echo "[2/5] 配置网站文件..."
if [ -d "/root/basketball_status" ]; then
    # 备份旧版本
    if [ -d "/var/www/html" ]; then
        mv /var/www/html /var/www/html_backup_$(date +%Y%m%d_%H%M%S) 2>/dev/null || true
    fi
    
    # 移动新文件
    mv /root/basketball_status /var/www/html
    echo "✓ 文件已移动到 /var/www/html/"
else
    echo "✗ 错误：未找到 /root/basketball_status 目录"
    echo "请先将项目文件夹上传到 /root/ 目录"
    exit 1
fi

# 3. 设置权限
echo "[3/5] 设置文件权限..."
chown -R www-data:www-data /var/www/html
chmod -R 755 /var/www/html

# 4. 配置Nginx
echo "[4/5] 配置Nginx..."
cat > /etc/nginx/sites-available/default << 'EOF'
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
    
    # 添加视频MIME类型
    location ~* \.(mp4|webm|ogg|avi|mov)$ {
        add_header Accept-Ranges bytes;
        add_header Cache-Control "public, max-age=31536000";
    }
}
EOF

# 测试Nginx配置
nginx -t

# 5. 启动Nginx
echo "[5/5] 启动Nginx..."
systemctl restart nginx
systemctl enable nginx

# 获取服务器IP
SERVER_IP=$(curl -s ifconfig.me)

echo ""
echo "========================================"
echo "  部署完成！"
echo "========================================"
echo ""
echo "访问地址: http://$SERVER_IP"
echo ""
echo "如果无法访问，请检查："
echo "  1. 腾讯云安全组是否放行了80端口"
echo "  2. 服务器防火墙是否关闭：ufw disable"
echo ""
