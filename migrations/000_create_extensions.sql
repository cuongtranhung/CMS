-- Create PostgreSQL Extensions
-- Description: Install required PostgreSQL extensions

-- UUID generation
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Full-text search support
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- PostGIS for geospatial features (optional, for location-based features)
-- CREATE EXTENSION IF NOT EXISTS "postgis";

COMMENT ON EXTENSION "uuid-ossp" IS 'UUID generation functions';
COMMENT ON EXTENSION "pg_trgm" IS 'Trigram matching for text search';
