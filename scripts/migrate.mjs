// Applies drizzle/ to one database. The target is always named explicitly so preview and
// production cannot be mixed up.
//
//   npm run db:migrate -- preview       uses PREVIEW_MIGRATION_URL
//   npm run db:migrate -- production    uses PRODUCTION_MIGRATION_URL
import { drizzle } from 'drizzle-orm/postgres-js';
import { migrate } from 'drizzle-orm/postgres-js/migrator';
import postgres from 'postgres';

const VARIABLES = {
  preview: 'PREVIEW_MIGRATION_URL',
  production: 'PRODUCTION_MIGRATION_URL',
};

const target = process.argv[2];
const variable = VARIABLES[target];

if (!variable || !process.env[variable]) {
  console.error(
    variable
      ? `${variable} belum diisi di .env.local.`
      : 'Pakai: npm run db:migrate -- preview | production',
  );
  process.exit(1);
}

const sql = postgres(process.env[variable], { max: 1, prepare: false, onnotice: () => {} });

try {
  await migrate(drizzle(sql), { migrationsFolder: 'drizzle' });

  const tables = await sql`
    select relname as name, relrowsecurity as rls
    from pg_class
    where relnamespace = 'public'::regnamespace and relkind = 'r'
    order by relname`;

  console.log(`Migrasi ${target} selesai.`);
  console.table(tables.map(({ name, rls }) => ({ name, rls })));

  if (tables.some(({ rls }) => !rls)) {
    console.error('Ada tabel tanpa RLS.');
    process.exitCode = 1;
  }
} finally {
  await sql.end();
}
