# Port Configuration

Port configuration cho Sports Court Management System.

## 🔌 Port Assignments

### Development Environment

| Service | Port | Protocol | URL |
|---------|------|----------|-----|
| **Backend API** | 5002 | HTTP | http://localhost:5002 |
| **Backend API (SSL)** | 7002 | HTTPS | https://localhost:7002 |
| **Frontend App** | 3002 | HTTP | http://localhost:3002 |
| **PostgreSQL** | 5432 | TCP | localhost:5432 |
| **Redis** | 6379 | TCP | localhost:6379 |

### Production Environment

| Service | Port | Protocol | URL |
|---------|------|----------|-----|
| **Backend API** | 5002 | HTTP | http://api.cms.vn |
| **Backend API (SSL)** | 443 | HTTPS | https://api.cms.vn |
| **Frontend App** | 3002 | HTTP | http://cms.vn |
| **PostgreSQL** | 63432 | TCP | 125.212.235.148:63432 |

## 📝 Configuration Files Updated

### Backend Configuration

**File: `backend/CMS.API/Properties/launchSettings.json`**
```json
{
  "profiles": {
    "http": {
      "applicationUrl": "http://localhost:5002"
    },
    "https": {
      "applicationUrl": "https://localhost:7002;http://localhost:5002"
    }
  }
}
```

**File: `backend/CMS.API/Program.cs`**
```csharp
// CORS configured for port 3002
policy.WithOrigins("http://localhost:3002", "https://localhost:3002")
```

### Frontend Configuration

**File: `frontend/vite.config.ts`**
```typescript
export default defineConfig({
  server: {
    port: 3002,
    proxy: {
      '/api': {
        target: 'http://localhost:5002',
        changeOrigin: true
      }
    }
  }
})
```

**File: `frontend/.env.example`**
```env
VITE_API_BASE_URL=http://localhost:5002
VITE_SIGNALR_HUB_URL=http://localhost:5002/hubs
```

### Docker Configuration

**File: `docker-compose.yml`**
```yaml
services:
  backend:
    ports:
      - "5002:80"

  frontend:
    ports:
      - "3002:80"
    environment:
      - VITE_API_BASE_URL=http://localhost:5002
```

## 🚀 Quick Start

### Start Backend (Port 5002)
```bash
cd backend/CMS.API
dotnet run
```

Accessible at:
- HTTP: http://localhost:5002
- HTTPS: https://localhost:7002
- Swagger: http://localhost:5002/swagger
- Health: http://localhost:5002/health

### Start Frontend (Port 3002)
```bash
cd frontend
npm install
npm run dev
```

Accessible at:
- App: http://localhost:3002

### Start with Docker
```bash
docker-compose up -d
```

Services will be available at:
- Frontend: http://localhost:3002
- Backend API: http://localhost:5002
- PostgreSQL: localhost:5432
- Redis: localhost:6379

## 🔧 Troubleshooting

### Port Already in Use

**Backend (5002):**
```bash
# Check what's using port 5002
lsof -i :5002

# Kill process
lsof -ti:5002 | xargs kill -9
```

**Frontend (3002):**
```bash
# Check what's using port 3002
lsof -i :3002

# Kill process
lsof -ti:3002 | xargs kill -9
```

### CORS Issues

If you get CORS errors, verify:
1. Backend CORS policy includes `http://localhost:3002`
2. Frontend is accessing `http://localhost:5002`
3. Both services are running

### Connection Refused

**Backend not responding:**
```bash
# Check if backend is running
curl http://localhost:5002/health

# Check logs
cd backend/CMS.API
dotnet run
```

**Frontend not connecting to backend:**
```bash
# Verify proxy configuration in vite.config.ts
# Check .env file has correct API URL
cat frontend/.env
```

## 📊 Port Testing

### Test Backend
```bash
# Health check
curl http://localhost:5002/health

# Test API endpoint
curl http://localhost:5002/api/venues

# Open Swagger
open http://localhost:5002/swagger
```

### Test Frontend
```bash
# Check if running
curl http://localhost:3002

# Open in browser
open http://localhost:3002
```

### Test Database
```bash
# PostgreSQL
psql -h localhost -p 5432 -U postgres -d cms_dev

# Redis
redis-cli -p 6379 ping
```

## 🔐 Firewall Configuration

### Windows Firewall

Allow inbound connections:
```powershell
# Backend
netsh advfirewall firewall add rule name="CMS Backend" dir=in action=allow protocol=TCP localport=5002

# Frontend
netsh advfirewall firewall add rule name="CMS Frontend" dir=in action=allow protocol=TCP localport=3002
```

### Linux iptables

```bash
# Backend
sudo iptables -A INPUT -p tcp --dport 5002 -j ACCEPT

# Frontend
sudo iptables -A INPUT -p tcp --dport 3002 -j ACCEPT
```

## 📱 Mobile App Configuration (Future)

When mobile apps are developed, configure:

**iOS/Android:**
```json
{
  "apiBaseUrl": "http://192.168.1.x:5002/api",
  "signalrHubUrl": "http://192.168.1.x:5002/hubs"
}
```

Replace `192.168.1.x` with your local machine IP address.

## 🌐 Production Deployment

### Reverse Proxy (Nginx)

**Backend:**
```nginx
server {
    listen 80;
    server_name api.cms.vn;

    location / {
        proxy_pass http://localhost:5002;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection keep-alive;
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

**Frontend:**
```nginx
server {
    listen 80;
    server_name cms.vn;

    location / {
        proxy_pass http://localhost:3002;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection keep-alive;
        proxy_set_header Host $host;
    }
}
```

## 📚 Related Documentation

- **API Documentation**: `/backend/API_DOCUMENTATION.md`
- **API Testing Guide**: `/backend/API_TESTING_GUIDE.md`
- **Development Guide**: `/DEVELOPMENT_GUIDE.md`
- **README**: `/README.md`
