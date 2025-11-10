const { DataSource } = require('typeorm');
const { User } = require('./dist/user/user.entity');
const { Country } = require('./dist/country/country.entity');
const { Car } = require('./dist/car/car.entity');
const { Booking } = require('./dist/booking/booking.entity');

const AppDataSource = new DataSource({
  type: 'postgres',
  url: process.env.DATABASE_URL || 'postgresql://postgres:Hackz%40201590@db.rmumkdrkmfhksqqhggdv.supabase.co:5432/postgres',
  ssl: {
    rejectUnauthorized: false
  },
  entities: [User, Country, Car, Booking],
  synchronize: true,
  logging: true
});

async function createTables() {
  try {
    console.log('Connecting to database...');
    await AppDataSource.initialize();
    console.log('Database connected successfully');
    
    console.log('Creating tables...');
    await AppDataSource.synchronize();
    console.log('Tables created successfully');
    
    // Insert sample countries
    const countryRepo = AppDataSource.getRepository(Country);
    const countries = [
      { name: 'France' },
      { name: 'Spain' },
      { name: 'Italy' },
      { name: 'Germany' },
      { name: 'United Kingdom' }
    ];
    
    for (const country of countries) {
      const existing = await countryRepo.findOne({ where: { name: country.name } });
      if (!existing) {
        await countryRepo.save(country);
        console.log(`Created country: ${country.name}`);
      }
    }
    
    console.log('Database setup completed successfully');
    await AppDataSource.destroy();
  } catch (error) {
    console.error('Error setting up database:', error.message);
    process.exit(1);
  }
}

createTables();
