# Operational Procedures

<cite>
**Referenced Files in This Document**   
- [restart-backend.ps1](file://restart-backend.ps1)
- [test-backend.sh](file://test-backend.sh)
- [backup_database.sh](file://backups/backup_database.sh)
- [HealthController.cs](file://backend/CMS.API/Controllers/HealthController.cs)
- [appsettings.json](file://backend/CMS.API/appsettings.json)
- [README.md](file://backups/README.md)
</cite>

## Table of Contents
1. [Introduction](#introduction)
2. [Service Management](#service-management)
3. [Database Backup Strategy](#database-backup-strategy)
4. [System Diagnostics and Troubleshooting](#system-diagnostics-and-troubleshooting)
5. [Emergency Recovery Procedures](#emergency-recovery-procedures)
6. [Resource Monitoring and Scaling](#resource-monitoring-and-scaling)

## Introduction
This document provides comprehensive operational procedures for the CMS (Court Management System) deployment. It covers routine maintenance tasks, backup strategies, diagnostic procedures, and emergency recovery protocols. The system consists of a .NET backend API, PostgreSQL database, and React frontend, with operational scripts provided for managing the deployment lifecycle.

## Service Management

### Service Restart Procedures
The CMS backend API can be restarted using the provided PowerShell script, which safely terminates the existing process and starts a new instance.

**Windows PowerShell Restart**
```powershell
./restart-backend.ps1
```

This script performs the following operations:
1. Checks for and kills any process running on port 5002
2. Starts the backend API using dotnet run command
3. Waits 8 seconds for server initialization
4. Tests the health endpoint to verify service availability

**Linux/WSL Restart**
For Linux environments, use the equivalent restart procedure through the dotnet CLI:
```bash
dotnet run --project backend/CMS.API --configuration Release
```

### Health Checks
The system provides a health endpoint that returns service status, timestamp, and version information.

**Health Endpoint**
```
GET http://localhost:5002/health
```

Expected response:
```json
{
  "Status": "Healthy",
  "Timestamp": "2025-11-11T08:00:00Z",
  "Version": "1.0.0"
}
```

The health check is automatically tested after restart and can be manually verified using the test script.

### Log Monitoring
Application logs are configured to be written to the logs directory with daily rolling files. The log path is specified in appsettings.json:

**Log Configuration**
```
logs/cms-.txt
```

Logs are formatted with timestamp, log level, message, and exception details. The minimum log level is set to Information, with specific overrides for system components.

**Section sources**
- [restart-backend.ps1](file://restart-backend.ps1#L1-L52)
- [HealthController.cs](file://backend/CMS.API/Controllers/HealthController.cs#L1-L20)
- [appsettings.json](file://backend/CMS.API/appsettings.json#L1-L38)

## Database Backup Strategy

### Automated Backup Process
The system includes a comprehensive backup strategy using a bash script that creates compressed database dumps with timestamped filenames.

**Backup Script Location**
```
backups/backup_database.sh
```

**Backup Configuration**
- Database: Court_Management
- Host: 103.57.221.139:5432
- User: postgres
- Backup Directory: /mnt/c/Users/Admin/source/repos/CMS/backups

### Backup Execution
The backup script can be executed manually or scheduled for automated runs.

**Manual Execution**
```bash
./backups/backup_database.sh
```

**Backup Filename Format**
```
backup_YYYYMMDD_HHMMSS.sql.gz
```

Example: `backup_20251111_074103.sql.gz`

### Retention Policy
The system implements an automated retention policy that keeps only the 7 most recent backup files, removing older backups to conserve storage space.

**Retention Implementation**
```bash
ls -t backup_*.sql.gz 2>/dev/null | tail -n +8 | xargs rm -f
```

This ensures that storage requirements are managed while maintaining a week's worth of backup history for recovery purposes.

### Automated Scheduling
Backups can be scheduled using system task schedulers.

**Linux Cron Schedule**
```bash
0 2 * * * /mnt/c/Users/Admin/source/repos/CMS/backups/backup_database.sh
```

**Windows Task Scheduler**
- Trigger: Daily at 2:00 AM
- Action: Start program → `wsl`
- Arguments: `/mnt/c/Users/Admin/source/repos/CMS/backups/backup_database.sh`

### Backup Security
Critical security practices for backups include:
- Never committing backup files to Git
- Storing backups in secure locations
- Encrypting backups for production environments
- Regularly testing restore procedures

**Section sources**
- [backup_database.sh](file://backups/backup_database.sh#L1-L66)
- [README.md](file://backups/README.md#L1-L131)

## System Diagnostics and Troubleshooting

### Diagnostic Scripts
The system provides diagnostic scripts for testing API functionality and connectivity.

**Backend Testing Script**
```bash
./test-backend.sh
```

This script performs the following tests:
1. Health endpoint check
2. Venues API endpoint
3. Courts API endpoint  
4. Bookings API endpoint

The script uses color-coded output to indicate success (green) or failure (red) for each test.

### Common Issues and Solutions
**Service Not Starting**
- Check if port 5002 is already in use
- Verify .NET runtime is installed and accessible
- Check application logs for startup errors

**Database Connection Issues**
- Verify database server is running and accessible
- Check connection string in appsettings.json
- Ensure network connectivity to database host

**Authentication Failures**
- Verify JWT configuration in appsettings.json
- Check token expiration settings
- Validate user credentials and permissions

### Performance Monitoring
The system includes analytics endpoints that provide operational metrics for monitoring system performance.

**Key Performance Indicators**
- API response times (P50 < 200ms, P95 < 500ms)
- Database query performance
- Memory and CPU utilization
- Request throughput and error rates

**Section sources**
- [test-backend.sh](file://test-backend.sh#L1-L71)
- [AnalyticsController.cs](file://backend/CMS.API/Controllers/AnalyticsController.cs#L1-L826)

## Emergency Recovery Procedures

### Database Restoration
In case of data loss or corruption, the system can be restored from backup files.

**Restoration Steps**
1. Decompress the backup file:
```bash
gunzip backup_20251111_074103.sql.gz
```

2. Restore the database:
```bash
PGPASSWORD='@abcd1234' psql \
  -h 103.57.221.139 \
  -p 5432 \
  -U postgres \
  -d Court_Management \
  < backup_20251111_074103.sql
```

**Warning**: This operation will overwrite the current database.

### Recovery Checklist
Before performing restoration:
- [ ] Notify all users of scheduled downtime
- [ ] Ensure no active transactions are in progress
- [ ] Verify the integrity of the backup file
- [ ] Have a rollback plan in case of restoration failure
- [ ] Test the restoration process in a development environment first

### Backup Verification
Regular verification of backups is critical for ensuring recovery readiness.

**Weekly Verification Tasks**
- [ ] Test restore on development database
- [ ] Verify data integrity and completeness
- [ ] Clean old backups according to retention policy

**Monthly Verification Tasks**
- [ ] Archive backups to cloud storage
- [ ] Document any schema changes
- [ ] Review and update backup strategy

**Section sources**
- [README.md](file://backups/README.md#L1-L131)

## Resource Monitoring and Scaling

### Resource Usage Monitoring
The system should be monitored for resource utilization to ensure optimal performance.

**Key Metrics to Monitor**
- CPU usage
- Memory consumption
- Disk I/O and storage capacity
- Network bandwidth
- Database connection pool usage

### Scaling Strategies
Based on load patterns, the system can be scaled horizontally or vertically.

**Vertical Scaling**
- Increase server resources (CPU, RAM, storage)
- Optimize database configuration and indexing
- Adjust application pool settings

**Horizontal Scaling**
- Implement load balancing across multiple instances
- Use Redis for caching and session storage
- Separate database read and write operations

### Performance Targets
The system should maintain the following performance benchmarks:
- API P50 response time: < 200ms
- API P95 response time: < 500ms
- Report generation: < 5 seconds for standard reports
- Dashboard load time: < 2 seconds

**Section sources**
- [appsettings.json](file://backend/CMS.API/appsettings.json#L1-L38)
- [AnalyticsController.cs](file://backend/CMS.API/Controllers/AnalyticsController.cs#L1-L826)