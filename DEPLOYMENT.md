# Deployment Guide - T-Shirt CRM

## GitHub Setup (One-time)

### 1. Create GitHub Repository
1. Go to [github.com/new](https://github.com/new)
2. Create a new repository named `tshirt-crm`
3. Do NOT initialize with README (you already have one)
4. Click **Create repository**

### 2. Push Local Code to GitHub
In your project directory on your local machine:

```bash
git init
git add .
git commit -m "Initial commit: T-Shirt CRM"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/tshirt-crm.git
git push -u origin main
```

Replace `YOUR_USERNAME` with your actual GitHub username.

---

## Server Deployment

### 1. SSH into Your Server
```bash
ssh root@31.97.110.197
```

### 2. Create Application Directory
```bash
mkdir -p /var/www/tshirt-crm
cd /var/www/tshirt-crm
```

### 3. Clone Repository
```bash
git clone https://github.com/YOUR_USERNAME/tshirt-crm.git .
```

### 4. Create Python Virtual Environment
```bash
python3 -m venv venv
source venv/bin/activate
```

### 5. Install Dependencies
```bash
pip install -r requirements.txt
```

### 6. Configure Environment
```bash
# Copy the example configuration
cp .env.example .env

# Edit with your actual credentials
nano .env
```

Press `Ctrl+X`, then `Y`, then `Enter` to save.

### 7. Test the Application
```bash
python app.py
```

Visit `http://31.97.110.197:5000` to verify it works.

Press `Ctrl+C` to stop.

---

## Running as a Service (Systemd)

To run the app automatically and keep it running:

### 1. Create Systemd Service File
```bash
sudo nano /etc/systemd/system/tshirt-crm.service
```

### 2. Paste This Configuration
```ini
[Unit]
Description=T-Shirt CRM Flask Application
After=network.target

[Service]
Type=notify
User=www-data
WorkingDirectory=/var/www/tshirt-crm
Environment="PATH=/var/www/tshirt-crm/venv/bin"
ExecStart=/var/www/tshirt-crm/venv/bin/python app.py
Restart=on-failure
RestartSec=10

[Install]
WantedBy=multi-user.target
```

Press `Ctrl+X`, `Y`, `Enter` to save.

### 3. Enable and Start Service
```bash
sudo systemctl daemon-reload
sudo systemctl enable tshirt-crm
sudo systemctl start tshirt-crm
```

### 4. Check Status
```bash
sudo systemctl status tshirt-crm
```

---

## Updates from GitHub

Whenever you push changes to GitHub, pull them on the server:

```bash
cd /var/www/tshirt-crm
git pull origin main
sudo systemctl restart tshirt-crm
```

---

## Nginx Reverse Proxy (Recommended)

If your server runs multiple applications, use Nginx to route traffic:

### 1. Install Nginx
```bash
sudo apt-get install nginx
```

### 2. Create Nginx Config
```bash
sudo nano /etc/nginx/sites-available/tshirt-crm
```

### 3. Paste This Configuration
```nginx
server {
    listen 80;
    server_name 31.97.110.197;

    location /tshirt-crm/ {
        proxy_pass http://127.0.0.1:5000/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

Press `Ctrl+X`, `Y`, `Enter` to save.

### 4. Enable Site
```bash
sudo ln -s /etc/nginx/sites-available/tshirt-crm /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

Now access the app at: `http://31.97.110.197/tshirt-crm/`

---

## Troubleshooting

### Check Application Logs
```bash
sudo journalctl -u tshirt-crm -f
```

### Check Nginx Logs
```bash
sudo tail -f /var/log/nginx/error.log
```

### Database Issues
The database file (`crm.db`) is created automatically. If you need to reset:
```bash
rm /var/www/tshirt-crm/crm.db
```

---

## Security Notes

- ✅ `.env` file is gitignored (credentials not pushed to GitHub)
- ✅ Database file is gitignored
- ⚠️ Keep GitHub repository PRIVATE if you don't want credentials exposed
- ⚠️ Use SSH keys for server authentication instead of passwords
