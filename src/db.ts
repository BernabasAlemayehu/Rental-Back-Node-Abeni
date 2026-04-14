import { initials } from './config'
import { Sequelize } from "sequelize";
import { Client } from "pg";

const { host, portS, user, password, database } = initials;

const dbConnection = async () => {
  const port = parseInt(portS)
  const client = new Client({
    host,
    port,
    user,
    password,
    database: 'postgres', // Connect to a default database to check/create the target one
  });

  try {
    await client.connect();
    // Check if the database exists
    const res = await client.query(`SELECT 1 FROM pg_database WHERE datname = $1`, [database]);
    
    if (res.rowCount === 0) {
      // Create database if not exists
      await client.query(`CREATE DATABASE "${database}"`);
      console.log(`Database "${database}" created successfully.`);
    }
  } catch (err) {
    console.error("Error during database initialization: ", err);
  } finally {
    await client.end();
  }
};

const sequelize = new Sequelize(database, user, password, {
  host: host,
  dialect: "postgres",
  port: parseInt(portS),
  logging: false, // Set to true if you want to see SQL queries
});

export {
  dbConnection,
  sequelize
};
