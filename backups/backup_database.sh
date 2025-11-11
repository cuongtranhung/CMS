#!/bin/bash

# Database Backup Script
# CMS - Sports Court Management System

# Configuration
DB_HOST="103.57.221.139"
DB_PORT="5432"
DB_NAME="Court_Management"
DB_USER="postgres"
DB_PASSWORD="@abcd1234"
BACKUP_DIR="/mnt/c/Users/Admin/source/repos/CMS/backups"

# Generate backup filename with timestamp
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
BACKUP_FILE="${BACKUP_DIR}/backup_${TIMESTAMP}.sql"

echo "=========================================="
echo "CMS Database Backup"
echo "=========================================="
echo "Host: ${DB_HOST}"
echo "Database: ${DB_NAME}"
echo "Backup file: ${BACKUP_FILE}"
echo ""

# Perform backup
echo "Starting backup..."
PGPASSWORD="${DB_PASSWORD}" /usr/lib/postgresql/17/bin/pg_dump \
  -h "${DB_HOST}" \
  -p "${DB_PORT}" \
  -U "${DB_USER}" \
  -d "${DB_NAME}" \
  -f "${BACKUP_FILE}"

# Check if backup was successful
if [ $? -eq 0 ]; then
    FILESIZE=$(ls -lh "${BACKUP_FILE}" | awk '{print $5}')
    echo "✓ Backup completed successfully!"
    echo "File: ${BACKUP_FILE}"
    echo "Size: ${FILESIZE}"

    # Optional: Compress backup
    echo ""
    echo "Compressing backup..."
    gzip "${BACKUP_FILE}"
    COMPRESSED_SIZE=$(ls -lh "${BACKUP_FILE}.gz" | awk '{print $5}')
    echo "✓ Compressed: ${BACKUP_FILE}.gz"
    echo "Compressed size: ${COMPRESSED_SIZE}"

    # Keep only last 7 backups
    echo ""
    echo "Cleaning old backups (keeping last 7)..."
    cd "${BACKUP_DIR}"
    ls -t backup_*.sql.gz 2>/dev/null | tail -n +8 | xargs rm -f
    REMAINING=$(ls -1 backup_*.sql.gz 2>/dev/null | wc -l)
    echo "✓ Backups remaining: ${REMAINING}"
else
    echo "✗ Backup failed!"
    exit 1
fi

echo ""
echo "=========================================="
echo "Backup completed at $(date)"
echo "=========================================="
