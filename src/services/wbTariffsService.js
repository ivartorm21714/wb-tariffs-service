const axios = require('axios');
const { upsertDailyTariffs } = require('./tariffsRepository');

/**
 * @typedef {import('../config').AppConfig} AppConfig
 * @typedef {import('knex').Knex} Knex
 */

/**
 * преобразует тариф wb к внутреннему формату
 * маппинг можно поправить под реальный ответ
 * @param {any} item
 */
function mapWbTariffItem(item) {
  // берем коэффициент из типичных полей
  const coefficient =
    item.coef ??
    item.coefficient ??
    item.coefValue ??
    item.delivery_coef ??
    null;

  if (coefficient == null) {
    throw new Error('Не найдено поле коэффициента в элементе тарифа. Адаптируйте mapWbTariffItem под фактический ответ API.');
  }

  const boxType = item.boxType || item.box_type || 'unknown';
  const warehouseId = item.warehouseId || item.warehouse_id || null;
  const warehouseName = item.warehouseName || item.warehouse_name || null;
  const direction = item.direction || null;

  return {
    box_type: String(boxType),
    warehouse_id: warehouseId != null ? Number(warehouseId) : null,
    warehouse_name: warehouseName != null ? String(warehouseName) : null,
    direction: direction != null ? String(direction) : null,
    coefficient: Number(coefficient),
    raw: item
  };
}

/**
 * запрашивает тарифы коробов и сохраняет их за сегодня
 * @param {Object} deps
 * @param {Knex} deps.knex
 * @param {AppConfig} deps.config
 */
async function fetchAndStoreTodayTariffs({ knex, config }) {
  if (!config.wbApiToken) {
    console.warn('[WB] WB_API_TOKEN не задан, пропускаем запрос тарифов.');
    return;
  }

  const url = `${config.wbApiBaseUrl}/tariffs/box`;

  console.log(`[WB] Запрашиваем тарифы коробов: ${url}`);

  const resp = await axios.get(url, {
    headers: {
      Authorization: `Bearer ${config.wbApiToken}`
    },
    timeout: 30000
  });

  const data = resp.data;

  if (!data) {
    console.warn('[WB] Пустой ответ от API тарифов коробов');
    return;
  }

  const items = Array.isArray(data) ? data : Array.isArray(data.result) ? data.result : [];

  if (!items.length) {
    console.warn('[WB] В ответе API нет элементов тарифа');
    return;
  }

  const mapped = [];
  for (const item of items) {
    try {
      mapped.push(mapWbTariffItem(item));
    } catch (e) {
      console.warn('[WB] Не удалось преобразовать элемент тарифа, пропускаем. Ошибка:', e.message);
    }
  }

  const today = new Date();
  await upsertDailyTariffs(knex, today, mapped);
  console.log(`[WB] Сохранено/обновлено тарифов на сегодня: ${mapped.length}`);
}

module.exports = {
  fetchAndStoreTodayTariffs
};
