# Basketball Stats Deploy Script for Windows
# Usage: Edit $serverIP, then run: .\deploy.ps1

$serverIP = "192.144.211.130"
$serverUser = "root"
$projectName = "basketball_stats"

Write-Host "========================================"
Write-Host "  Basketball Stats Deploy Script"
Write-Host "========================================"
Write-Host ""

# Check server IP
if ($serverIP -eq "your_server_ip") {
    Write-Host "Error: Please edit `$serverIP in this script" -ForegroundColor Red
    exit 1
}

# Check scp/ssh
if (!(Get-Command scp -ErrorAction SilentlyContinue)) {
    Write-Host "Error: scp not found. Please install OpenSSH client" -ForegroundColor Red
    exit 1
}

Write-Host "Step 1: Packing files..."
$zipPath = "$PSScriptRoot\..\$projectName.zip"
Compress-Archive -Path "$PSScriptRoot\*" -DestinationPath $zipPath -Force

Write-Host "Step 2: Uploading to server..."
scp -o StrictHostKeyChecking=no $zipPath "${serverUser}@${serverIP}:/tmp/"

Write-Host "Step 3: Deploying on server..."
$remoteScript = @'
PROJECT_NAME="basketball_stats"

if ! command -v nginx &> /dev/null; then
    echo "Installing Nginx..."
    apt update
    apt install nginx unzip -y
fi

if [ -d "/var/www/html" ]; then
    mv /var/www/html /var/www/html_backup_$(date +%Y%m%d_%H%M%S)
fi

cd /tmp
unzip -o ${PROJECT_NAME}.zip -d basketball_status_extract
mv basketball_status_extract /var/www/html

chown -R www-data:www-data /var/www/html
chmod -R 755 /var/www/html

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
    client_max_body_size 100M;
}
EOF

nginx -t
systemctl restart nginx
systemctl enable nginx
rm -f /tmp/${PROJECT_NAME}.zip

echo "========================================"
echo "  Deploy Success!"
echo "  URL: http://$(curl -s ifconfig.me)"
echo "========================================"
'@

ssh -o StrictHostKeyChecking=no "${serverUser}@${serverIP}" $remoteScript

Write-Host "Step 4: Cleaning up..."
Remove-Item $zipPath -Force

Write-Host ""
Write-Host "========================================"
Write-Host "  Deploy Success!"
Write-Host "  URL: http://$serverIP"
Write-Host "========================================"
Write-Host ""
Write-Host "Note: If cannot access, check:"
Write-Host "  1. Tencent Cloud security group port 80"
Write-Host "  2. Server firewall (ufw status)"
