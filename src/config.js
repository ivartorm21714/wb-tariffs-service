require('dotenv').config();

/**
 * @typedef {Object} AppConfig
 * @property {string} wbApiToken
 * @property {string} wbApiBaseUrl
 * @property {string[]} googleSheetsIds
 * @property {string} googleCredentialsPath
 * @property {string} dbHost
 * @property {number} dbPort
 * @property {string} dbUser
 * @property {string} dbPassword
 * @property {string} dbName
 * @property {string} tariffsScheduleCron
 */

/**
 * @returns {AppConfig}
 */
function loadConfig() {
  const googleSheetsIds = (process.env.GOOGLE_SHEETS_IDS || '')
    .split(',')
    .map((id) => id.trim())
    .filter(Boolean);

  return {
    wbApiToken: process.env.WB_API_TOKEN || '',
    wbApiBaseUrl: process.env.WB_API_BASE_URL || 'https://common-api.wildberries.ru/api/v1',
    googleSheetsIds,
    googleCredentialsPath:
      process.env.GOOGLE_APPLICATION_CREDENTIALS || '/app/config/google-credentials.json',
    dbHost: process.env.DB_HOST || 'db',
    dbPort: Number(process.env.DB_PORT) || 5432,
    dbUser: process.env.DB_USER || 'postgres',
    dbPassword: process.env.DB_PASSWORD || 'postgres',
    dbName: process.env.DB_NAME || 'postgres',
    tariffsScheduleCron: process.env.TARIFFS_SCHEDULE_CRON || '0 * * * *' // раз в час, в начале часа
  };
}

module.exports = {
  loadConfig
};
