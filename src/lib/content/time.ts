/** Türkiye has used UTC+3 all year since 2016, so a fixed offset is exact. */
const OFFSET_MS = 3 * 60 * 60 * 1000;

/** ISO time → value of a datetime-local input, in Türkiye time. */
export const toIstanbulInput = (iso: string | null | undefined) => (iso ? new Date(Date.parse(iso) + OFFSET_MS).toISOString().slice(0, 16) : "");

/** Value of a datetime-local input, in Türkiye time → ISO time. */
export const fromIstanbulInput = (value: string) => (value ? new Date(`${value}:00+03:00`).toISOString() : null);
