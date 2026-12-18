import { PGlite } from "@electric-sql/pglite";
import fs from "node:fs";
import assert from "node:assert/strict";
const db = new PGlite();
const a = "11111111-1111-1111-1111-111111111111",
  b = "22222222-2222-2222-2222-222222222222";
await db.exec(`create role anon; create role authenticated; create schema auth;
create table auth.users(id uuid primary key);
insert into auth.users values ('${a}'),('${b}');
create function auth.uid() returns uuid language sql as $$select current_setting('app.uid')::uuid$$;
grant usage on schema auth to authenticated;`);
await db.exec(fs.readFileSync("setup.sql", "utf8"));
await db.exec(
  `set role authenticated; set app.uid='${a}';insert into midway_progress values ('${a}','Axe','clear','true');`,
);
assert.equal((await db.query("select * from midway_progress")).rows.length, 1);
await db.exec(`set app.uid='${b}'`);
assert.equal((await db.query("select * from midway_progress")).rows.length, 0);
await assert.rejects(
  db.exec(`insert into midway_progress values ('${a}','Lina','clear','true')`),
  /row-level security/,
);
await db.exec("reset role;set role anon");
await assert.rejects(
  db.exec("select * from midway_progress"),
  /permission denied/,
);
await db.close();
console.log("Account isolation passed");
