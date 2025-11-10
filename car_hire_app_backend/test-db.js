const { Client } = require('pg');

const client = new Client({
  connectionString: 'postgresql://postgres:Hackz%40201590@db.rmumkdrkmfhksqqhggdv.supabase.co:5432/postgres',
  ssl: { rejectUnauthorized: false }
});

async function testDatabase() {
  try {
    console.log('Connecting to Supabase database...');
    await client.connect();
    console.log('✓ Database connected successfully');
    
    // Check what tables exist
    const tablesResult = await client.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public';
    `);
    console.log('Tables found:', tablesResult.rows.map(r => r.table_name));
    
    // Check if country table has data
    if (tablesResult.rows.some(r => r.table_name === 'country')) {
      const countryResult = await client.query('SELECT COUNT(*) FROM country;');
      console.log('Countries count:', countryResult.rows[0].count);
      
      const sampleCountries = await client.query('SELECT name FROM country LIMIT 5;');
      console.log('Sample countries:', sampleCountries.rows.map(r => r.name));
    } else {
      console.log('❌ Country table not found');
    }
    
    // Check if users table exists
    if (tablesResult.rows.some(r => r.table_name === 'users')) {
      const usersResult = await client.query('SELECT COUNT(*) FROM users;');
      console.log('Users count:', usersResult.rows[0].count);
    } else {
      console.log('❌ Users table not found');
    }
    
    await client.end();
    console.log('✓ Database test completed');
  } catch (error) {
    console.error('❌ Database error:', error.message);
    await client.end();
  }
}

testDatabase();
