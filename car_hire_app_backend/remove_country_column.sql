-- Remove the country column from cars table
ALTER TABLE cars DROP COLUMN country;

-- Verify the changes
SELECT make, model, "countryId" FROM cars LIMIT 5;
