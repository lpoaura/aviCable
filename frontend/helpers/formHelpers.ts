export const getLocaleDateString = (date: Date | string | number): string => {
    const d = date instanceof Date ? date : new Date(date)
    if (isNaN(d.getTime())) return ''

    const formatter = new Intl.DateTimeFormat('default', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
    });

    const parts = formatter.formatToParts(d);

    const year = parts.find(part => part.type === 'year')?.value;
    const month = parts.find(part => part.type === 'month')?.value;
    const day = parts.find(part => part.type === 'day')?.value;

    return `${year}-${month}-${day}`;
}
