# CMS Deployment Guide

Hướng dẫn deploy Sports Court Management System lên production.

---

## ✅ PRE-DEPLOYMENT CHECKLIST

### Backend Ready
- [x] All API endpoints tested
- [x] Database migrations ready
- [x] Connection strings configured
- [x] Logging configured (Serilog)
- [x] Health checks working
- [x] CORS configured
- [ ] JWT authentication implemented
- [ ] SignalR hubs configured
- [ ] Redis caching configured

### Frontend Ready
- [x] All 177 screens implemented
- [x] API integration complete
- [x] Environment variables configured
- [x] Build tested
- [ ] Production API URLs updated
- [ ] Analytics tracking added
- [ ] Error boundary implemented
- [ ] Performance optimized

### Database Ready
- [x] Production database: 103.57.221.139:5432
- [x] Database: Court_Management
- [x] Migrations ready
- [ ] Backup strategy configured
- [ ] Monitoring setup

---

## 🚀 DEPLOYMENT STEPS

### 1. Backend Deployment

**Build for Production**:
```bash
cd backend/CMS.API
dotnet publish -c Release -o ./publish
```

**Deploy Options**:

**Option A: IIS (Windows Server)**:
```powershell
# Copy publish folder to IIS
Copy-Item -Path ./publish/* -Destination "C:\inetpub\wwwroot\cms-api" -Recurse

# Configure IIS
# - Create Application Pool (.NET Core)
# - Create Website pointing to cms-api folder
# - Set port 5002
# - Configure HTTPS certificate
```

**Option B: Linux Server (Ubuntu)**:
```bash
# Install .NET runtime
wget https://dot.net/v1/dotnet-install.sh
chmod +x dotnet-install.sh
./dotnet-install.sh --runtime aspnetcore

# Copy files
scp -r ./publish/* user@server:/var/www/cms-api/

# Configure systemd service
sudo nano /etc/systemd/system/cms-api.service

# Service file content:
[Unit]
Description=CMS API Service

[Service]
WorkingDirectory=/var/www/cms-api
ExecStart=/usr/bin/dotnet /var/www/cms-api/CMS.API.dll
Restart=always
RestartSec=10
SyslogIdentifier=cms-api
User=www-data
Environment=ASPNETCORE_ENVIRONMENT=Production
Environment=ASPNETCORE_URLS=http://localhost:5002

[Install]
WantedBy=multi-user.target

# Start service
sudo systemctl enable cms-api
sudo systemctl start cms-api
sudo systemctl status cms-api
```

**Option C: Docker**:
```bash
# Build image
docker build -t cms-api:latest -f backend/CMS.API/Dockerfile .

# Run container
docker run -d \
  -p 5002:80 \
  -e ConnectionStrings__DefaultConnection="Host=103.57.221.139;Port=5432;Database=Court_Management;Username=postgres;Password=@abcd1234" \
  --name cms-api \
  cms-api:latest
```

### 2. Frontend Deployment

**Build for Production**:
```bash
cd frontend

# Update .env.production
cat > .env.production << EOF
VITE_API_BASE_URL=https://api.cms.vn
VITE_SIGNALR_HUB_URL=https://api.cms.vn/hubs
VITE_ENVIRONMENT=production
EOF

# Build
npm run build
```

**Deploy Options**:

**Option A: Nginx (Static Files)**:
```bash
# Copy dist folder
scp -r dist/* user@server:/var/www/cms-frontend/

# Nginx config
sudo nano /etc/nginx/sites-available/cms-frontend

# Config content:
server {
    listen 80;
    server_name cms.vn www.cms.vn;

    root /var/www/cms-frontend;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location /api {
        proxy_pass http://localhost:5002;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}

# Enable site
sudo ln -s /etc/nginx/sites-available/cms-frontend /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

**Option B: Vercel/Netlify**:
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
cd frontend
vercel --prod

# Or Netlify
npm i -g netlify-cli
netlify deploy --prod --dir=dist
```

**Option C: Docker**:
```bash
# Build image
docker build -t cms-frontend:latest -f frontend/Dockerfile .

# Run container
docker run -d \
  -p 3002:80 \
  -e VITE_API_BASE_URL=https://api.cms.vn \
  --name cms-frontend \
  cms-frontend:latest
```

### 3. Database Setup

**Production Database**:
```bash
# Connect to database
PGPASSWORD='@abcd1234' psql -h 103.57.221.139 -p 5432 -U postgres -d Court_Management

# Run migrations (if needed)
cd migrations
PGPASSWORD='@abcd1234' psql -h 103.57.221.139 -p 5432 -U postgres -d Court_Management -f 000_create_extensions.sql
PGPASSWORD='@abcd1234' psql -h 103.57.221.139 -p 5432 -U postgres -d Court_Management -f 001_create_base_tables.sql
# ... run all migration files
```

**Backup Configuration**:
```bash
# Daily backup script
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
PGPASSWORD='@abcd1234' pg_dump -h 103.57.221.139 -p 5432 -U postgres -d Court_Management > backup_$DATE.sql
# Upload to S3 or storage
```

---

## 🔒 SECURITY CONFIGURATION

### Backend Security
```json
// appsettings.Production.json
{
  "ConnectionStrings": {
    "DefaultConnection": "Host=103.57.221.139;Port=5432;Database=Court_Management;Username=postgres;Password=@abcd1234"
  },
  "Jwt": {
    "SecretKey": "CHANGE-THIS-TO-SECURE-KEY-MIN-32-CHARS",
    "Issuer": "CMS.API",
    "Audience": "CMS.Client",
    "ExpirationMinutes": 60
  },
  "AllowedHosts": "cms.vn,*.cms.vn"
}
```

**Security Headers** (in Program.cs):
```csharp
app.Use(async (context, next) =>
{
    context.Response.Headers.Add("X-Frame-Options", "DENY");
    context.Response.Headers.Add("X-Content-Type-Options", "nosniff");
    context.Response.Headers.Add("X-XSS-Protection", "1; mode=block");
    context.Response.Headers.Add("Strict-Transport-Security", "max-age=31536000");
    await next();
});
```

### Frontend Security
```typescript
// .env.production
VITE_API_BASE_URL=https://api.cms.vn
VITE_SIGNALR_HUB_URL=https://api.cms.vn/hubs
VITE_ENVIRONMENT=production
# Don't commit .env files!
```

---

## 📊 MONITORING & LOGGING

### Application Insights
```bash
# Install Application Insights (Azure)
dotnet add package Microsoft.ApplicationInsights.AspNetCore

# Configure in Program.cs
builder.Services.AddApplicationInsightsTelemetry();
```

### Logging
**Backend**: Serilog already configured
- Console logging: ✅
- File logging: ✅ (logs/cms-.txt)
- Add: Seq, Elasticsearch, or Application Insights

**Frontend**: Add error tracking
```bash
npm install @sentry/react
```

---

## 🧪 PRODUCTION TESTING

### Load Testing
```bash
# Install Apache Bench
# Test API
ab -n 1000 -c 10 https://api.cms.vn/api/courts

# Test Frontend
ab -n 1000 -c 10 https://cms.vn/
```

### Security Testing
```bash
# Install OWASP ZAP or similar
# Scan for vulnerabilities
# Fix any HIGH/CRITICAL issues
```

### Performance Testing
- [ ] Page load < 3 seconds
- [ ] API response < 500ms
- [ ] Database queries < 100ms
- [ ] Lighthouse score > 90

---

## 🌐 DNS & SSL CONFIGURATION

### DNS Setup
```
Type    Name                Value
A       cms.vn              Your-Server-IP
A       www.cms.vn          Your-Server-IP
A       api.cms.vn          Your-Server-IP
CNAME   *.cms.vn            cms.vn
```

### SSL Certificate (Let's Encrypt)
```bash
# Install certbot
sudo apt install certbot python3-certbot-nginx

# Get certificate
sudo certbot --nginx -d cms.vn -d www.cms.vn -d api.cms.vn

# Auto-renewal
sudo certbot renew --dry-run
```

---

## 📈 SCALABILITY PLANNING

### Auto-scaling
**Backend**:
- CPU > 70% → Scale up
- CPU < 30% → Scale down
- Min instances: 2
- Max instances: 10

**Database**:
- Read replicas for reporting
- Connection pooling
- Query optimization

**Caching**:
- Redis for sessions
- Redis for court availability (10s TTL)
- Redis for pricing rules (1h TTL)

### CDN Setup
```bash
# CloudFront or CloudFlare
# Cache static assets (images, CSS, JS)
# Edge locations: Asia-Pacific
```

---

## 🔄 CI/CD PIPELINE

### GitHub Actions Example
```yaml
name: Deploy CMS

on:
  push:
    branches: [main]

jobs:
  deploy-backend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: Setup .NET
        uses: actions/setup-dotnet@v1
        with:
          dotnet-version: 8.0.x
      - name: Build
        run: dotnet build --configuration Release
      - name: Test
        run: dotnet test
      - name: Publish
        run: dotnet publish -c Release -o ./publish
      - name: Deploy
        run: # Deploy to server

  deploy-frontend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: Setup Node
        uses: actions/setup-node@v2
        with:
          node-version: 18
      - name: Install
        run: cd frontend && npm install
      - name: Build
        run: cd frontend && npm run build
      - name: Deploy
        run: # Deploy dist folder
```

---

## 📞 SUPPORT & MAINTENANCE

### Monitoring Checklist
- [ ] Uptime monitoring (UptimeRobot, Pingdom)
- [ ] Error tracking (Sentry, Application Insights)
- [ ] Performance monitoring (New Relic, Datadog)
- [ ] Log aggregation (Seq, Elasticsearch)
- [ ] Database monitoring (pgAdmin, CloudWatch)

### Backup Schedule
- [ ] Database: Daily full, Hourly incremental
- [ ] Application files: Weekly
- [ ] Logs: Daily rotation, 30-day retention
- [ ] Test restore: Monthly

### Maintenance Windows
- **Scheduled**: Sundays 2-5 AM (Asia/Ho_Chi_Minh)
- **Notification**: 7 days advance via email/SMS
- **Emergency**: Immediate with rollback plan

---

## 🎯 GO-LIVE CHECKLIST

### Pre-Launch (1 week before)
- [ ] Final UAT completed
- [ ] All bugs fixed
- [ ] Performance tested
- [ ] Security audit passed
- [ ] Backup/restore tested
- [ ] Documentation finalized
- [ ] Training completed
- [ ] Support team ready

### Launch Day
- [ ] Deploy backend
- [ ] Deploy frontend
- [ ] Run database migrations
- [ ] Verify all integrations
- [ ] Monitor logs
- [ ] Test critical paths
- [ ] Announce to users

### Post-Launch (1 week after)
- [ ] Monitor error rates
- [ ] Monitor performance
- [ ] Collect user feedback
- [ ] Fix critical issues
- [ ] Optimize as needed

---

## 📚 ADDITIONAL RESOURCES

**Documentation**:
- PROJECT_TRACKER.md - Progress tracking
- PROJECT_100_COMPLETE.md - Completion summary
- API_DOCUMENTATION.md - API reference
- FRONTEND_SETUP.md - Frontend guide
- Backend: http://localhost:5002/swagger

**Demo**:
- Frontend: http://localhost:3002
- Backend: http://localhost:5002
- Swagger: http://localhost:5002/swagger

---

## 🎉 DEPLOYMENT COMPLETE

**After successful deployment**:
✅ Application accessible at https://cms.vn
✅ API accessible at https://api.cms.vn
✅ Monitoring active
✅ Backups running
✅ Support team ready

**🚀 READY FOR PRODUCTION USE! 🚀**

---

**Guide Version**: 1.0
**Last Updated**: November 10, 2025
**Status**: Ready for deployment
