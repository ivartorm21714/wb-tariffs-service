/**
 * @param {import('knex').Knex} knex
 */
exports.up = async function up(knex) {
  await knex.schema.createTable('tariffs_box', (table) => {
    table.increments('id').primary();

    // дата тарифа
    table.date('tariff_date').notNullable().index();

    // поля тарифа
    table.string('box_type').notNullable();
    table.integer('warehouse_id').nullable();
    table.string('warehouse_name').nullable();
    table.string('direction').nullable();

    // коэффициент тарифа для сортировки
    table.decimal('coefficient', 10, 4).notNullable();

    // сырой json тарифа
    table.jsonb('raw').notNullable();

    table.timestamps(true, true);

    table.unique(['tariff_date', 'box_type', 'warehouse_id', 'direction'], {
      indexName: 'uniq_tariffs_box_per_day'
    });
  });
};

/**
 * @param {import('knex').Knex} knex
 */
exports.down = async function down(knex) {
  await knex.schema.dropTableIfExists('tariffs_box');
};
