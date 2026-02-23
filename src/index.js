const { loadConfig } = require('./config');
const knex = require('./db/knex');
const { startTariffsScheduler } = require('./scheduler');

async function main() {
  const config = loadConfig();

  if (!config.wbApiToken) {
    console.warn('[WARN] WB_API_TOKEN не задан. Запросы к API WB будут завершаться ошибкой.');
  }

  console.log('[BOOT] Применяем миграции БД...');
  await knex.migrate.latest();
  console.log('[BOOT] Миграции применены.');

  console.log('[BOOT] Запускаем планировщик тарифов...');
  startTariffsScheduler({ knex, config });
  console.log('[BOOT] Сервис запущен.');
}

main().catch((err) => {
  console.error('Fatal error in main()', err);
  process.exit(1);
});
