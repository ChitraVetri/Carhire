-- Add country column to cars table
ALTER TABLE cars ADD COLUMN country VARCHAR;

-- Update the country column based on the countryId
UPDATE cars SET country = countries.name
FROM countries
WHERE cars."countryId" = countries.id;

-- Make the country column NOT NULL
ALTER TABLE cars ALTER COLUMN country SET NOT NULL;

-- Verify the changes
SELECT make, model, "countryId", country FROM cars LIMIT 5;
