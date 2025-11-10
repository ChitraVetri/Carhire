-- Performance Optimization: Database Indexes
-- This migration adds indexes for frequently queried fields to improve query performance

-- Users table indexes
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_created_at ON users("createdAt");
CREATE INDEX IF NOT EXISTS idx_users_updated_at ON users("updatedAt");
CREATE INDEX IF NOT EXISTS idx_users_destination_country ON users USING GIN("destinationCountry");
CREATE INDEX IF NOT EXISTS idx_users_car_type_preference ON users("carTypePreference");

-- Cars table indexes
CREATE INDEX IF NOT EXISTS idx_cars_make_model ON cars(make, model);
CREATE INDEX IF NOT EXISTS idx_cars_year ON cars(year);
CREATE INDEX IF NOT EXISTS idx_cars_available ON cars("isAvailable");
CREATE INDEX IF NOT EXISTS idx_cars_experience ON cars(experience);
CREATE INDEX IF NOT EXISTS idx_cars_country_id ON cars("countryId");
CREATE INDEX IF NOT EXISTS idx_cars_created_at ON cars("createdAt");
CREATE INDEX IF NOT EXISTS idx_cars_available_country ON cars("isAvailable", "countryId") WHERE "isAvailable" = true;

-- Bookings table indexes
CREATE INDEX IF NOT EXISTS idx_bookings_user_id ON bookings("userId");
CREATE INDEX IF NOT EXISTS idx_bookings_car_id ON bookings("carId");
CREATE INDEX IF NOT EXISTS idx_bookings_pickup_datetime ON bookings("pickupDateTime");
CREATE INDEX IF NOT EXISTS idx_bookings_dropoff_datetime ON bookings("dropoffDateTime");
CREATE INDEX IF NOT EXISTS idx_bookings_country ON bookings(country);
CREATE INDEX IF NOT EXISTS idx_bookings_created_at ON bookings("createdAt");
CREATE INDEX IF NOT EXISTS idx_bookings_date_range ON bookings("pickupDateTime", "dropoffDateTime");
CREATE INDEX IF NOT EXISTS idx_bookings_user_created ON bookings("userId", "createdAt");

-- Quote requests table indexes
CREATE INDEX IF NOT EXISTS idx_quote_requests_user_id ON quote_requests("userId");
CREATE INDEX IF NOT EXISTS idx_quote_requests_city ON quote_requests(city);
CREATE INDEX IF NOT EXISTS idx_quote_requests_experience ON quote_requests(experience);
CREATE INDEX IF NOT EXISTS idx_quote_requests_vehicle_category ON quote_requests("vehicleCategory");
CREATE INDEX IF NOT EXISTS idx_quote_requests_status ON quote_requests(status);
CREATE INDEX IF NOT EXISTS idx_quote_requests_created_at ON quote_requests("createdAt");
CREATE INDEX IF NOT EXISTS idx_quote_requests_user_status ON quote_requests("userId", status);

-- Countries table indexes
CREATE INDEX IF NOT EXISTS idx_countries_name ON countries(name);

-- Composite indexes for common query patterns
CREATE INDEX IF NOT EXISTS idx_cars_search ON cars("isAvailable", experience, "countryId") WHERE "isAvailable" = true;
CREATE INDEX IF NOT EXISTS idx_bookings_overlap_check ON bookings("carId", "pickupDateTime", "dropoffDateTime");
CREATE INDEX IF NOT EXISTS idx_users_profile_search ON users("destinationCountry", "carTypePreference") WHERE "destinationCountry" IS NOT NULL;

-- Partial indexes for better performance on filtered queries
CREATE INDEX IF NOT EXISTS idx_cars_luxury_available ON cars(make, model, year) WHERE experience = 'Luxury' AND "isAvailable" = true;
CREATE INDEX IF NOT EXISTS idx_quote_requests_pending ON quote_requests("createdAt", "userId") WHERE status = 'pending';

-- Full-text search indexes (if using PostgreSQL with full-text search)
-- CREATE INDEX IF NOT EXISTS idx_cars_fulltext ON cars USING gin(to_tsvector('english', make || ' ' || model));

-- Performance statistics update
ANALYZE users;
ANALYZE cars;
ANALYZE bookings;
ANALYZE quote_requests;
ANALYZE countries;

-- Add comments for documentation
COMMENT ON INDEX idx_users_email IS 'Index for user authentication and lookup';
COMMENT ON INDEX idx_cars_available_country IS 'Composite index for car availability search by country';
COMMENT ON INDEX idx_bookings_date_range IS 'Index for booking date range queries and overlap detection';
COMMENT ON INDEX idx_quote_requests_user_status IS 'Composite index for user quote status queries';
