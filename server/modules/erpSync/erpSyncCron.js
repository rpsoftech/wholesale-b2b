import cron from "node-cron";
import { startSync, recoverStaleRuns, setCronInfo } from "./erpSyncService.js";

/**
 * Scheduled ERP sync (India time):
 *   products + variants — every 30 min   (ERP_SYNC_PRODUCTS_CRON)
 *   master data         — daily 02:30    (ERP_SYNC_MASTERS_CRON)
 * Set ERP_SYNC_ENABLED=false to switch the schedule off (manual sync still works).
 */
const TZ = "Asia/Kolkata";

export async function startErpSyncCron() {
  const stale = await recoverStaleRuns().catch(() => 0);
  if (stale) console.log(`⚠️  Marked ${stale} interrupted ERP sync run(s) as failed`);

  if (process.env.ERP_SYNC_ENABLED === "false") {
    setCronInfo({ enabled: false });
    console.log("⏸️  ERP sync schedule disabled (ERP_SYNC_ENABLED=false)");
    return;
  }

  const productsExpr = process.env.ERP_SYNC_PRODUCTS_CRON || "*/30 * * * *";
  const mastersExpr = process.env.ERP_SYNC_MASTERS_CRON || "30 2 * * *";

  const run = (scope) => async () => {
    try {
      const { done } = await startSync({ scope, trigger: "CRON" });
      await done;
    } catch (err) {
      // 409 = a manual run is in progress; everything else is already logged.
      if (err?.statusCode !== 409) console.error(`[erp-sync] scheduled ${scope} sync failed:`, err.message);
    }
  };

  cron.schedule(productsExpr, run("products"), { timezone: TZ, name: "erp-products" });
  cron.schedule(mastersExpr, run("masters"), { timezone: TZ, name: "erp-masters" });
  setCronInfo({ enabled: true, timezone: TZ, products: productsExpr, masters: mastersExpr });
  console.log(`✅ ERP sync scheduled — products "${productsExpr}", masters "${mastersExpr}" (${TZ})`);
}
