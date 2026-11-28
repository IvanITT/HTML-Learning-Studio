/**
 * Local learning-data backup. No network, no accounts. Export includes progress,
 * drafts, activity, and small kv values; preferences stay in localStorage.
 */

import { dbAdd, dbClear, dbGetAll, dbPut, getKV, setKV } from "./db.js";
import { CURRENT_SCHEMA_VERSION } from "./migrations.js";

const MAX_BACKUP_BYTES = 8 * 1024 * 1024;

export async function exportLearningData() {
  const [progress, drafts, activity, lastRoute] = await Promise.all([
    dbGetAll("progress"),
    dbGetAll("drafts"),
    dbGetAll("activity"),
    getKV("lastRoute", ""),
  ]);
  return {
    format: "html-learning-studio-backup",
    schemaVersion: CURRENT_SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    progress,
    drafts,
    activity,
    kv: { lastRoute },
  };
}

export function validateBackup(data) {
  if (!data || typeof data !== "object") throw new Error("Backup is not an object");
  if (data.format !== "html-learning-studio-backup") throw new Error("Unknown backup format");
  if (!Number.isInteger(data.schemaVersion) || data.schemaVersion > CURRENT_SCHEMA_VERSION) {
    throw new Error("Backup schema is newer than this app");
  }
  for (const key of ["progress", "drafts", "activity"]) {
    if (!Array.isArray(data[key])) throw new Error(`Backup is missing ${key}`);
  }
  const bytes = new TextEncoder().encode(JSON.stringify(data)).length;
  if (bytes > MAX_BACKUP_BYTES) throw new Error("Backup exceeds the 8 MB limit");
  return true;
}

export async function importLearningData(data, { includeDrafts = true } = {}) {
  validateBackup(data);
  await dbClear("progress");
  await dbClear("activity");
  if (includeDrafts) await dbClear("drafts");
  for (const record of data.progress) {
    await dbPut("progress", record);
  }
  if (includeDrafts) {
    for (const draft of data.drafts) await dbPut("drafts", draft);
  }
  for (const entry of data.activity) {
    const { entryId, ...record } = entry;
    await dbAdd("activity", record);
  }
  await setKV("lastRoute", data.kv?.lastRoute ?? "#/");
  await setKV("schemaVersion", CURRENT_SCHEMA_VERSION);
  return {
    progress: data.progress.length,
    drafts: includeDrafts ? data.drafts.length : 0,
    activity: data.activity.length,
  };
}
