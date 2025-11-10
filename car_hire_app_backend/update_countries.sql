-- Update cars to reference only France or Spain
UPDATE cars SET "countryId" = 1 WHERE "countryId" NOT IN (1, 2);

-- Delete countries other than France and Spain
DELETE FROM countries WHERE name NOT IN ('France', 'Spain');

-- Verify the changes
SELECT * FROM countries;
SELECT make, model, "countryId" FROM cars LIMIT 5;
