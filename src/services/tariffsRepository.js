/** @typedef {import('knex').Knex} Knex */

/**
 * сохраняет тарифы за день upsert по ключу
 * @param {Knex} knex
 * @param {Date} date
 * @param {Array<{ box_type: string; warehouse_id: number | null; warehouse_name?: string | null; direction?: string | null; coefficient: number; raw: any; }>} tariffs
 */
async function upsertDailyTariffs(knex, date, tariffs) {
  if (!tariffs.length) return;

  const tariffDate = date.toISOString().slice(0, 10); // дата в формате yyyy mm dd

  const rows = tariffs.map((t) => ({
    tariff_date: tariffDate,
    box_type: t.box_type,
    warehouse_id: t.warehouse_id ?? null,
    warehouse_name: t.warehouse_name ?? null,
    direction: t.direction ?? null,
    coefficient: t.coefficient,
    raw: t.raw
  }));

  const chunkSize = 100;
  for (let i = 0; i < rows.length; i += chunkSize) {
    const chunk = rows.slice(i, i + chunkSize);
    // on conflict upsert
    await knex('tariffs_box')
      .insert(chunk)
      .onConflict(['tariff_date', 'box_type', 'warehouse_id', 'direction'])
      .merge({
        coefficient: knex.raw('EXCLUDED.coefficient'),
        raw: knex.raw('EXCLUDED.raw'),
        updated_at: knex.fn.now()
      });
  }
}

/**
 * возвращает тарифы за день отсортированные по коэффициенту
 * @param {Knex} knex
 * @param {Date} date
 */
async function getDailyTariffsSorted(knex, date) {
  const tariffDate = date.toISOString().slice(0, 10);
  return knex('tariffs_box')
    .where({ tariff_date: tariffDate })
    .orderBy('coefficient', 'asc');
}

module.exports = {
  upsertDailyTariffs,
  getDailyTariffsSorted
};
