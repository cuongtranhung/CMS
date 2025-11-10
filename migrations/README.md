# Database Migrations

SQL migration scripts for PostgreSQL database setup.

## Execution Order

Execute the migration files in numerical order:

1. `000_create_core_schema.sql` - Creates core schema and extensions
2. `001_create_public_booking_tables.sql` - Creates public-facing booking tables
3. `002_create_functions_triggers.sql` - Database functions and triggers
4. Additional numbered migrations as needed

## Migration Naming Convention

```
[number]_[description].sql
```

Example: `003_add_payment_gateway_tables.sql`

## How to Run Migrations

### Local Development
```bash
psql -h localhost -p 5432 -U postgres -d cms_dev -f migrations/000_create_core_schema.sql
```

### Production
```bash
PGPASSWORD='password' psql -h 125.212.235.148 -p 63432 -U postgres -d 911db -f migrations/000_create_core_schema.sql
```

### Using Docker
```bash
docker exec -i cms-postgres psql -U postgres -d cms_dev < migrations/000_create_core_schema.sql
```

## Rollback Strategy

Each migration should include a corresponding rollback script if needed:
- `000_create_core_schema.sql` → `000_rollback_core_schema.sql`

## Notes

- All timestamps stored in UTC (timezone = 0)
- Use soft deletes (deleted_at column) for main entities
- Include audit columns: created_at, updated_at, created_by, updated_by
- Use UUID for primary keys
- All tables should include proper indexes for performance
