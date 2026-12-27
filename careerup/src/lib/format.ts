const TZ = "Europe/Lisbon";
const dateFmt = new Intl.DateTimeFormat("pt-PT", { day: "numeric", month: "long", year: "numeric", timeZone: TZ });
const shortFmt = new Intl.DateTimeFormat("pt-PT", { day: "2-digit", month: "2-digit", year: "numeric", timeZone: TZ });
const numberFmt = new Intl.NumberFormat("pt-PT");

export const formatDate = (d: Date) => dateFmt.format(d);
export const formatShortDate = (d: Date) => shortFmt.format(d);
export const formatNumber = (n: number) => numberFmt.format(n);
export const plural = (n: number, one: string, many: string) => `${formatNumber(n)} ${n === 1 ? one : many}`;
