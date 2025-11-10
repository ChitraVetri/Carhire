-- Create users table
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "fullName" VARCHAR NOT NULL,
    email VARCHAR UNIQUE NOT NULL,
    "passwordHash" VARCHAR NOT NULL,
    "createdAt" TIMESTAMP DEFAULT NOW(),
    "updatedAt" TIMESTAMP DEFAULT NOW(),
    "destinationCountry" TEXT[],
    "carTypePreference" VARCHAR,
    "whatsappNumber" VARCHAR,
    "profilePictureUrl" VARCHAR,
    "contactPreferences" TEXT
);

-- Create countries table
CREATE TABLE IF NOT EXISTS countries (
    id SERIAL PRIMARY KEY,
    name VARCHAR UNIQUE NOT NULL
);

-- Create cars table
CREATE TABLE IF NOT EXISTS cars (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    make VARCHAR NOT NULL,
    model VARCHAR NOT NULL,
    year INTEGER NOT NULL,
    "imageUrl" VARCHAR NOT NULL,
    "isAvailable" BOOLEAN DEFAULT true,
    experience VARCHAR,
    "createdAt" TIMESTAMP DEFAULT NOW(),
    "updatedAt" TIMESTAMP DEFAULT NOW(),
    "countryId" INTEGER REFERENCES countries(id)
);

-- Create bookings table
CREATE TABLE IF NOT EXISTS bookings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "pickupLocation" VARCHAR NOT NULL,
    "dropoffLocation" VARCHAR NOT NULL,
    "pickupDateTime" TIMESTAMP WITH TIME ZONE NOT NULL,
    "dropoffDateTime" TIMESTAMP WITH TIME ZONE NOT NULL,
    country VARCHAR NOT NULL,
    "createdAt" TIMESTAMP DEFAULT NOW(),
    "updatedAt" TIMESTAMP DEFAULT NOW(),
    "userId" UUID REFERENCES users(id),
    "carId" UUID REFERENCES cars(id)
);

-- Create quote_requests table
CREATE TABLE IF NOT EXISTS quote_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    city VARCHAR NOT NULL,
    experience VARCHAR NOT NULL,
    "vehicleCategory" VARCHAR NOT NULL,
    "contactMethod" VARCHAR,
    status VARCHAR DEFAULT 'pending',
    "createdAt" TIMESTAMP DEFAULT NOW(),
    "updatedAt" TIMESTAMP DEFAULT NOW(),
    "userId" UUID REFERENCES users(id)
);

-- Insert sample countries (only Spain and France)
INSERT INTO countries (name) VALUES 
    ('France'),
    ('Spain')
ON CONFLICT (name) DO NOTHING;

-- Insert sample cars
INSERT INTO cars (make, model, year, "imageUrl", experience, "countryId") VALUES 
    ('BMW', 'X5', 2023, 'https://example.com/bmw-x5.jpg', 'Luxury', 1),
    ('Mercedes', 'C-Class', 2023, 'https://example.com/mercedes-c.jpg', 'Luxury', 1),
    ('Volkswagen', 'Golf', 2022, 'https://example.com/vw-golf.jpg', 'Family', 2),
    ('Audi', 'A4', 2023, 'https://example.com/audi-a4.jpg', 'Luxury', 1)
ON CONFLICT DO NOTHING;

-- Insert sample users (password hash is for 'password123')
INSERT INTO users (id, "fullName", email, "passwordHash") VALUES
    ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'John Doe', 'john@example.com', '$2b$10$3euPcmQFCiblsZeEu5s7p.9wvgQsS0z3hCPji7KzKlutL5eMvYfyG'),
    ('b0eebc99-9c0b-4ef8-bb6d-6bb9bd380a22', 'Jane Smith', 'jane@example.com', '$2b$10$3euPcmQFCiblsZeEu5s7p.9wvgQsS0z3hCPji7KzKlutL5eMvYfyG')
ON CONFLICT DO NOTHING;

-- Add contactPreferences column if it doesn't exist (migration)
ALTER TABLE users ADD COLUMN IF NOT EXISTS "contactPreferences" TEXT;
