import i18n from './i18n';

export function formatCurrency(amount: number, currency: string = '€'): string {
    // Formatter based on locale: French uses comma as decimal separator, English uses dot
    // Example: 10000.50 -> "10 000,50 €" in French, "10,000.50 €" in English
    const isFrench = i18n.locale.startsWith('fr');
    const parts = amount.toFixed(2).split('.');
    // Thousands separator: space in French, comma in English
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, isFrench ? " " : ",");
    // Decimal separator: comma in French, dot in English
    return `${parts.join(isFrench ? ',' : '.')} ${currency}`;
}
