const cron = require('node-cron');
const { fetchAndStoreTodayTariffs } = require('./services/wbTariffsService');
const { updateAllSheetsWithTariffs } = require('./services/googleSheetsService');

/** @typedef {import('./config').AppConfig} AppConfig */
/** @typedef {import('knex').Knex} Knex */

/**
 * запускает планировщик тарифов
 * @param {{ knex: Knex; config: AppConfig }} params
 */
function startTariffsScheduler({ knex, config }) {
  // первый запуск сразу
  runCycle({ knex, config }).catch((err) => {
    console.error('[SCHEDULER] Ошибка при первом запуске цикла:', err);
  });

  // дальше по cron
  cron.schedule(config.tariffsScheduleCron, () => {
    runCycle({ knex, config }).catch((err) => {
      console.error('[SCHEDULER] Ошибка в плановом цикле:', err);
    });
  });

  console.log(`[SCHEDULER] Планировщик запущен с расписанием ${config.tariffsScheduleCron}`);
}

/**
 * один цикл обновления тарифов и таблиц
 * @param {{ knex: Knex; config: AppConfig }} params
 */
async function runCycle({ knex, config }) {
  console.log('[SCHEDULER] Запуск цикла обновления тарифов...');
  await fetchAndStoreTodayTariffs({ knex, config });
  await updateAllSheetsWithTariffs({ knex, config, date: new Date() });
  console.log('[SCHEDULER] Цикл обновления тарифов завершён.');
}

module.exports = {
  startTariffsScheduler
};
