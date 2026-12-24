const { R } = require("redbean-node");
const { log } = require("../src/util");

/**
 * HomiesHouse fork: database columns the fork adds.
 *
 * Done as an idempotent check at startup instead of a knex migration, so the
 * database can still be opened by stock Uptime Kuma (a rollback) without knex
 * finding an applied migration file it doesn't have.
 *
 * maintenance.kind: "maintenance" (default) or "development". A development
 * entry marks its monitors as tracked but not public yet (shown purple).
 * @returns {Promise<void>}
 */
async function ensureHHSchema() {
    if (!(await R.knex.schema.hasColumn("maintenance", "kind"))) {
        log.info("db", "HomiesHouse fork: adding maintenance.kind");
        await R.knex.schema.alterTable("maintenance", (table) => {
            table.string("kind", 20).notNullable().defaultTo("maintenance");
        });
    }
}

module.exports = { ensureHHSchema };
