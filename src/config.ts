export const config = {
  port: Number(process.env.PORT ?? 3001),
  catalogServiceUrl: process.env.CATALOG_SERVICE_URL ?? 'http://catalog-service:3002',
  // Local runs only: there is no gateway, so requests without `x-account-id` act as this account.
  localAccountId: process.env.LOCAL_ACCOUNT_ID,
  db: {
    host: process.env.DB_HOST ?? 'mysql',
    port: Number(process.env.DB_PORT ?? 3306),
    username: process.env.DB_USER ?? 'root',
    password: process.env.DB_PASSWORD ?? 'root',
    database: process.env.DB_NAME ?? 'cart',
    // Prints every SQL statement, including START TRANSACTION / COMMIT.
    logging: process.env.DB_LOGGING === 'true'
  }
}
