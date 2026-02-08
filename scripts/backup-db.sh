#!/bin/bash
# AXEL Database Backup Script

# Configuration
BACKUP_DIR="./backups"
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
DATABASE_URL=$(grep DATABASE_URL .env | cut -d '=' -f2 | tr -d '"')

# Create backup directory if it doesn't exist
mkdir -p $BACKUP_DIR

echo "Starting database backup for AXEL..."

# We use prisma to possibly export or just pg_dump if it's postgres
# Assuming PostgreSQL as common choice for production AXEL
if [[ $DATABASE_URL == postgresql* ]]; then
  # Extract DB name from URL if possible or use a default
  DB_NAME=$(echo $DATABASE_URL | awk -F'/' '{print $NF}' | awk -F'?' '{print $1}')
  FILENAME="$BACKUP_DIR/axel_db_$TIMESTAMP.sql"
  
  echo "Backing up PostgreSQL database: $DB_NAME"
  # This requires pg_dump to be installed
  pg_dump "$DATABASE_URL" > "$FILENAME"
  
  if [ $? -eq 0 ]; then
    echo "Backup successful: $FILENAME"
    # Keep only last 7 days of backups
    find $BACKUP_DIR -name "axel_db_*.sql" -mtime +7 -delete
  else
    echo "Backup failed!"
    exit 1
  fi
else
  echo "Unsupported database for automatic backup or DATABASE_URL not found."
  # Alternate: Prisma export (if applicable/JSON)
  # npx prisma db pull ... 
  exit 1
fi
