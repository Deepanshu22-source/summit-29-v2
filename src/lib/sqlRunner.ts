export interface SqlTableResult {
  columns: string[];
  values: (string | number | null)[][];
}

export interface SqlRunOutput {
  passed: boolean;
  userTable?: SqlTableResult;
  expectedTable?: SqlTableResult;
  feedback: string;
  error?: string;
  durationMs: number;
}

interface SqlJsDatabase {
  run: (sql: string) => void;
  exec: (sql: string) => { columns: string[]; values: (string | number | null)[][] }[];
  close: () => void;
}

interface SqlJsStatic {
  Database: new () => SqlJsDatabase;
}

declare global {
  interface Window {
    initSqlJs?: (config: { locateFile: (file: string) => string }) => Promise<SqlJsStatic>;
  }
}

let sqlPromise: Promise<SqlJsStatic> | null = null;

function loadSqlJs(): Promise<SqlJsStatic> {
  if (sqlPromise) return sqlPromise;
  sqlPromise = new Promise<SqlJsStatic>((resolve, reject) => {
    const startInit = () => {
      if (!window.initSqlJs) {
        reject(new Error('SQLite WebAssembly loader unavailable.'));
        return;
      }
      window
        .initSqlJs({
          locateFile: (file: string) => `/wasm/${file}`,
        })
        .then(resolve)
        .catch(reject);
    };

    if (window.initSqlJs) {
      startInit();
      return;
    }

    const script = document.createElement('script');
    script.src = '/wasm/sql-wasm.js';
    script.async = true;
    script.onload = startInit;
    script.onerror = () => reject(new Error('Failed to load /wasm/sql-wasm.js'));
    document.head.appendChild(script);
  });
  return sqlPromise;
}

function normalizeCell(val: string | number | null): string {
  if (val === null || val === undefined) return 'NULL';
  if (typeof val === 'number') {
    return Number.isInteger(val) ? String(val) : val.toFixed(4);
  }
  const num = Number(val);
  if (val !== '' && !Number.isNaN(num) && /^-?\d+\.\d+$/.test(String(val))) {
    return num.toFixed(4);
  }
  return String(val).trim();
}

export async function runSqlChallenge(
  schemaSql: string,
  userSql: string,
  referenceSql: string,
  orderedComparison = true
): Promise<SqlRunOutput> {
  const t0 = performance.now();
  const trimmed = userSql.trim();
  if (!trimmed) {
    return {
      passed: false,
      feedback: 'Write a SQL query first.',
      error: 'Empty SQL query.',
      durationMs: 0,
    };
  }

  try {
    const SQL = await loadSqlJs();
    const dbRef = new SQL.Database();
    const dbUser = new SQL.Database();

    try {
      dbRef.run(schemaSql);
      dbUser.run(schemaSql);

      const refExec = dbRef.exec(referenceSql);
      const expectedTable: SqlTableResult = refExec[0]
        ? { columns: refExec[0].columns, values: refExec[0].values }
        : { columns: [], values: [] };

      const userExec = dbUser.exec(trimmed);
      const userTable: SqlTableResult = userExec[0]
        ? { columns: userExec[0].columns, values: userExec[0].values }
        : { columns: [], values: [] };

      if (userTable.columns.length !== expectedTable.columns.length) {
        return {
          passed: false,
          userTable,
          expectedTable,
          feedback: `Column count mismatch: expected ${expectedTable.columns.length} columns (${expectedTable.columns.join(', ')}), got ${userTable.columns.length}.`,
          durationMs: Math.round(performance.now() - t0),
        };
      }

      if (userTable.values.length !== expectedTable.values.length) {
        return {
          passed: false,
          userTable,
          expectedTable,
          feedback: `Row count mismatch: expected ${expectedTable.values.length} rows, got ${userTable.values.length} rows.`,
          durationMs: Math.round(performance.now() - t0),
        };
      }

      const serializeRows = (rows: (string | number | null)[][]) => {
        const mapped = rows.map((r) => r.map(normalizeCell).join(' | '));
        return orderedComparison ? mapped : [...mapped].sort();
      };

      const expRows = serializeRows(expectedTable.values);
      const gotRows = serializeRows(userTable.values);

      for (let i = 0; i < expRows.length; i++) {
        if (expRows[i] !== gotRows[i]) {
          return {
            passed: false,
            userTable,
            expectedTable,
            feedback: `Mismatch at row ${i + 1}: expected [${expRows[i]}], got [${gotRows[i]}].`,
            durationMs: Math.round(performance.now() - t0),
          };
        }
      }

      return {
        passed: true,
        userTable,
        expectedTable,
        feedback: `Exact match across all ${expectedTable.values.length} rows and ${expectedTable.columns.length} columns.`,
        durationMs: Math.round(performance.now() - t0),
      };
    } finally {
      dbRef.close();
      dbUser.close();
    }
  } catch (err) {
    return {
      passed: false,
      feedback: 'SQL syntax or execution error.',
      error: err instanceof Error ? err.message : String(err),
      durationMs: Math.round(performance.now() - t0),
    };
  }
}
