const fs = require('fs');
const { google } = require('googleapis');
const { getDailyTariffsSorted } = require('./tariffsRepository');

/** @typedef {import('knex').Knex} Knex */
/** @typedef {import('../config').AppConfig} AppConfig */

/**
 * создает клиент google sheets из сервисного аккаунта
 * @param {string} credentialsPath
 */
function createSheetsClient(credentialsPath) {
  if (!fs.existsSync(credentialsPath)) {
    throw new Error(`Файл с учётными данными Google не найден по пути: ${credentialsPath}`);
  }

  const credentials = JSON.parse(fs.readFileSync(credentialsPath, 'utf8'));

  const scopes = ['https://www.googleapis.com/auth/spreadsheets'];

  const auth = new google.auth.GoogleAuth({
    credentials,
    scopes
  });

  return google.sheets({ version: 'v4', auth });
}

/**
 * обновляет лист stocks_coefs данными тарифов
 * @param {Object} deps
 * @param {Knex} deps.knex
 * @param {AppConfig} deps.config
 * @param {string} spreadsheetId
 * @param {Date} date
 */
async function updateSpreadsheetWithTariffs({ knex, config, spreadsheetId, date }) {
  const sheets = createSheetsClient(config.googleCredentialsPath);

  const tariffs = await getDailyTariffsSorted(knex, date);

  const header = ['tariff_date', 'box_type', 'warehouse_id', 'warehouse_name', 'direction', 'coefficient'];

  const rows = tariffs.map((t) => [
    t.tariff_date,
    t.box_type,
    t.warehouse_id == null ? '' : String(t.warehouse_id),
    t.warehouse_name || '',
    t.direction || '',
    String(t.coefficient)
  ]);

  const values = [header, ...rows];

  const range = 'stocks_coefs!A1:F' + Math.max(1, values.length);

  // очищаем диапазон и записываем данные
  await sheets.spreadsheets.values.clear({
    spreadsheetId,
    range
  });

  await sheets.spreadsheets.values.update({
    spreadsheetId,
    range,
    valueInputOption: 'RAW',
    requestBody: {
      values
    }
  });

  console.log(`[GS] Обновлена таблица ${spreadsheetId} (${range}), записано строк: ${values.length}`);
}

/**
 * обновляет все google таблицы тарифами за день
 * @param {{ knex: Knex; config: AppConfig; date: Date }} params
 */
async function updateAllSheetsWithTariffs({ knex, config, date }) {
  if (!config.googleSheetsIds.length) {
    console.warn('[GS] GOOGLE_SHEETS_IDS не заданы, пропускаем обновление Google Sheets');
    return;
  }

  for (const spreadsheetId of config.googleSheetsIds) {
    try {
      await updateSpreadsheetWithTariffs({ knex, config, spreadsheetId, date });
    } catch (err) {
      console.error(`[GS] Ошибка при обновлении таблицы ${spreadsheetId}:`, err.message);
    }
  }
}

module.exports = {
  updateAllSheetsWithTariffs
};
