# Database Backups

**Database**: Court_Management
**Host**: 103.57.221.139:5432

---

## 📦 Backup Files

Backups được lưu trong thư mục này với format:
```
backup_YYYYMMDD_HHMMSS.sql.gz
```

**Retention Policy**: Giữ lại 7 backups gần nhất

---

## 🔧 Manual Backup

### Linux/WSL
```bash
./backup_database.sh
```

### Windows PowerShell
```powershell
$env:PGPASSWORD="@abcd1234"
& "C:\Program Files\PostgreSQL\17\bin\pg_dump.exe" `
  -h 103.57.221.139 `
  -p 5432 `
  -U postgres `
  -d Court_Management `
  -f "backup_$(Get-Date -Format 'yyyyMMdd_HHmmss').sql"
```

---

## 📥 Restore From Backup

### Decompress
```bash
gunzip backup_20251111_074103.sql.gz
```

### Restore
```bash
PGPASSWORD='@abcd1234' psql \
  -h 103.57.221.139 \
  -p 5432 \
  -U postgres \
  -d Court_Management \
  < backup_20251111_074103.sql
```

**⚠️ Warning**: This will overwrite current database!

---

## ⏰ Automated Backup (Recommended)

### Linux Cron
```bash
# Edit crontab
crontab -e

# Add daily backup at 2 AM
0 2 * * * /mnt/c/Users/Admin/source/repos/CMS/backups/backup_database.sh
```

### Windows Task Scheduler
1. Open Task Scheduler
2. Create Basic Task
3. Trigger: Daily at 2:00 AM
4. Action: Start program → `wsl`
5. Arguments: `/mnt/c/Users/Admin/source/repos/CMS/backups/backup_database.sh`

---

## 📊 Current Backup

**Latest**: `backup_20251111_074103.sql` (261KB)
**Date**: November 11, 2025 07:41
**Status**: ✅ Success

**Contents**:
- All 35+ tables
- All data (venues, courts, bookings, users, etc.)
- Indexes and constraints
- Functions and triggers

---

## 🔐 Security

**Important**:
- ❌ Never commit backup files to Git
- ✅ Store in secure location
- ✅ Encrypt backups for production
- ✅ Test restore regularly

**Backup storage options**:
- Local: This folder (development only)
- Cloud: AWS S3, Google Cloud Storage
- Network: NAS, File server

---

## ✅ Backup Checklist

### Daily
- [ ] Automated backup runs
- [ ] Verify backup file created
- [ ] Check backup size

### Weekly
- [ ] Test restore on dev database
- [ ] Verify data integrity
- [ ] Clean old backups

### Monthly
- [ ] Archive to cloud storage
- [ ] Document any schema changes
- [ ] Review backup strategy

---

**Script**: `backup_database.sh`
**Status**: Ready for automated backups
**Last Backup**: November 11, 2025 07:41
