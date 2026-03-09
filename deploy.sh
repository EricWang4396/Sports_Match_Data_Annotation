#!/bin/bash

# 篮球技术统计系统 - 腾讯云部署脚本
# 使用方法：
# 1. 修改下面的 SERVER_IP 为你的腾讯云服务器IP
# 2. 运行：bash deploy.sh

SERVER_IP="192.144.211.130"
SERVER_USER="root"
PROJECT_NAME="basketball_stats"

# 颜色输出
GREEN='\033[0;32m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}========================================${NC}"
echo -e "${BLUE}  篮球技术统计系统 - 部署脚本${NC}"
echo -e "${BLUE}========================================${NC}"
echo ""

# 检查是否设置了服务器IP
if [ "$SERVER_IP" = "192.144.211.130" ]; then
    echo "错误：请修改脚本中的 SERVER_IP 为你的腾讯云服务器IP"
    exit 1
fi

echo -e "${GREEN}步骤1: 打包项目文件...${NC}"
cd ..
zip -r ${PROJECT_NAME}.zip basketball_status/
mv ${PROJECT_NAME}.zip basketball_status/
cd basketball_status

echo -e "${GREEN}步骤2: 上传文件到服务器...${NC}"
scp ${PROJECT_NAME}.zip ${SERVER_USER}@${SERVER_IP}:/tmp/

echo -e "${GREEN}步骤3: 在服务器上部署...${NC}"
ssh ${SERVER_USER}@${SERVER_IP} << 'REMOTE_SCRIPT'
    # 安装Nginx（如果还没安装）
    if ! command -v nginx &> /dev/null; then
        echo "安装Nginx..."
        apt update
        apt install nginx unzip -y
    fi
    
    # 备份旧版本
    if [ -d "/var/www/html" ]; then
        mv /var/www/html /var/www/html_backup_$(date +%Y%m%d_%H%M%S)
    fi
    
    # 解压新版本
    cd /tmp
    unzip -o ${PROJECT_NAME}.zip
    mv basketball_status /var/www/html
    
    # 设置权限
    chown -R www-data:www-data /var/www/html
    chmod -R 755 /var/www/html
    
    # 配置Nginx
    cat > /etc/nginx/sites-available/default << 'EOF'
server {
    listen 80 default_server;
    listen [::]:80 default_server;
    
    root /var/www/html;
    index index.html index.htm;
    
    server_name _;
    
    location / {
        try_files $uri $uri/ =404;
    }
    
    # 允许大文件上传
    client_max_body_size 100M;
}
EOF
    
    # 测试Nginx配置
    nginx -t
    
    # 重启Nginx
    systemctl restart nginx
    systemctl enable nginx
    
    # 清理
    rm -f /tmp/${PROJECT_NAME}.zip
    
    echo "========================================"
    echo "  部署完成！"
    echo "  访问地址: http://$(curl -s ifconfig.me)"
    echo "========================================"
REMOTE_SCRIPT

echo -e "${GREEN}步骤4: 清理本地临时文件...${NC}"
rm -f ${PROJECT_NAME}.zip

echo ""
echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}  部署成功！${NC}"
echo -e "${GREEN}  访问地址: http://${SERVER_IP}${NC}"
echo -e "${GREEN}========================================${NC}"
