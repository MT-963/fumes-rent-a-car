/** PostgREST / Postgres codes for "this table (or relation) does not exist yet". */
export const isMissingTable = (code: string | undefined) => code === "PGRST205" || code === "42P01" || code === "PGRST200";
