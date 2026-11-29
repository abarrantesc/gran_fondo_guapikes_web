const crc = new Intl.NumberFormat('es-CR', { style: 'currency', currency: 'CRC', maximumFractionDigits: 0 });
export const formatCRC = (n) => crc.format(n);
export const formatDate = (iso) =>
  new Intl.DateTimeFormat('es-CR', { dateStyle: 'long', timeZone: 'America/Costa_Rica' }).format(new Date(`${iso}T12:00:00-06:00`));
export const formatKm = (n) => `${new Intl.NumberFormat('es-CR', { maximumFractionDigits: 2 }).format(n)} km`;
