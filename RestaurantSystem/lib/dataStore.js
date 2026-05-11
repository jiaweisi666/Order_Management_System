const fs = require("node:fs/promises");
const path = require("node:path");

const databaseFile = path.join(__dirname, "..", "database.json");

let writeQueue = Promise.resolve();

function isObjectLike(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function normalizeDatabaseShape(seed = {}) {
  const safeSeed = isObjectLike(seed) ? seed : {};

  return {
    dishes: Array.isArray(safeSeed.dishes) ? safeSeed.dishes : [],
    tables: Array.isArray(safeSeed.tables) ? safeSeed.tables : [],
    signals: isObjectLike(safeSeed.signals) ? safeSeed.signals : {}
  };
}

async function readDatabase() {
  try {
    const raw = await fs.readFile(databaseFile, "utf8");
    return normalizeDatabaseShape(JSON.parse(raw));
  } catch (error) {
    if (error.code === "ENOENT") {
      const emptyState = normalizeDatabaseShape();
      await fs.writeFile(databaseFile, JSON.stringify(emptyState, null, 2), "utf8");
      return emptyState;
    }

    if (error instanceof SyntaxError) {
      throw new Error("database.json 内容格式无效，无法解析。");
    }

    throw error;
  }
}

async function writeDatabase(nextState) {
  const normalized = normalizeDatabaseShape(nextState);
  await fs.writeFile(databaseFile, JSON.stringify(normalized, null, 2), "utf8");
  return normalized;
}

function updateDatabase(mutator) {
  const task = writeQueue.then(async () => {
    const latest = await readDatabase();
    const sandbox = clone(latest);
    const mutated = await mutator(sandbox);
    return writeDatabase(mutated || sandbox);
  });

  writeQueue = task.catch(() => undefined);
  return task;
}

module.exports = {
  readDatabase,
  writeDatabase,
  updateDatabase
};
