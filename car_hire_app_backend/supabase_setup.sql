-- Swift Hire App Database Setup for Supabase
-- Run this script in your Supabase SQL editor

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
    "profilePictureUrl" VARCHAR
);

-- Create country table
CREATE TABLE IF NOT EXISTS country (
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
    "countryId" INTEGER REFERENCES country(id)
);

-- Create booking table
CREATE TABLE IF NOT EXISTS booking (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "startDate" DATE NOT NULL,
    "endDate" DATE NOT NULL,
    "totalCost" DECIMAL(10,2) NOT NULL,
    status VARCHAR DEFAULT 'pending',
    "createdAt" TIMESTAMP DEFAULT NOW(),
    "updatedAt" TIMESTAMP DEFAULT NOW(),
    "userId" UUID REFERENCES users(id),
    "carId" UUID REFERENCES cars(id)
);

-- Create quote_request table
CREATE TABLE IF NOT EXISTS quote_request (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "fullName" VARCHAR NOT NULL,
    email VARCHAR NOT NULL,
    "whatsappNumber" VARCHAR,
    country VARCHAR NOT NULL,
    "experienceLevel" VARCHAR NOT NULL,
    "additionalRequests" TEXT,
    status VARCHAR DEFAULT 'pending',
    "createdAt" TIMESTAMP DEFAULT NOW(),
    "updatedAt" TIMESTAMP DEFAULT NOW()
);

-- Insert sample countries
INSERT INTO country (name) VALUES 
    ('France'),
    ('Spain'),
    ('Italy'),
    ('Germany'),
    ('United Kingdom'),
    ('Netherlands'),
    ('Belgium'),
    ('Switzerland'),
    ('Austria'),
    ('Portugal')
ON CONFLICT (name) DO NOTHING;

-- Insert sample cars
INSERT INTO cars (make, model, year, "imageUrl", experience, "countryId") VALUES 
    ('BMW', 'X5', 2023, 'https://images.unsplash.com/photo-1555215695-3004980ad54e?w=500', 'Luxury', 1),
    ('Mercedes', 'C-Class', 2023, 'https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?w=500', 'Luxury', 1),
    ('Volkswagen', 'Golf', 2022, 'https://images.unsplash.com/photo-1502877338535-766e1452684a?w=500', 'Family', 2),
    ('Audi', 'A4', 2023, 'https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?w=500', 'Luxury', 3),
    ('Toyota', 'Camry', 2023, 'https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb?w=500', 'Family', 4),
    ('Porsche', '911', 2023, 'https://images.unsplash.com/photo-1544636331-e26879cd4d9b?w=500', 'Sports', 5)
ON CONFLICT DO NOTHING;
