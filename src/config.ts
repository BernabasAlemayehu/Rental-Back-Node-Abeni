interface DbCredentials {
    host: string;
    database: string;
    password: string;
    user: string;
    portS: string;
}

export const initials: DbCredentials = {
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  user: process.env.DB_USER,
  portS: process.env.DB_PORT,
};