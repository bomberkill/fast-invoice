import * as Localization from 'expo-localization';

export const getDeviceCurrency = () => {
    // Basic mapping based on region code
    const locales = Localization.getLocales();
    const region = locales[0]?.regionCode || 'US';
    const currency = locales[0]?.currencyCode || 'USD';

    // Override or refinement logic if needed
    // West/Central African CFA franc countries
    const xafCountries = ['CM', 'CF', 'TD', 'CG', 'GQ', 'GA', 'SN', 'CI', 'BF', 'ML', 'NE', 'TG', 'BJ', 'GW'];

    if (xafCountries.includes(region)) {
        return 'XAF';
    }

    if (region === 'FR' || region === 'DE' || region === 'IT' || region === 'ES') {
        return 'EUR';
    }

    return currency; // Default to device currency code if available, or USD
};

export const getLocalizedPrice = (tier: 'premium' | 'pro', interval: 'monthly' | 'yearly') => {
    const currency = getDeviceCurrency();

    // Base prices (simplified)
    const pricing: Record<string, Record<string, number>> = {
        'EUR': {
            'premium_monthly': 4.99,
            'premium_yearly': 49.99,
            'pro_monthly': 9.99,
            'pro_yearly': 99.99
        },
        'USD': {
            'premium_monthly': 4.99,
            'premium_yearly': 49.99,
            'pro_monthly': 9.99,
            'pro_yearly': 99.99
        },
        'XAF': {
            'premium_monthly': 3000,
            'premium_yearly': 30000,
            'pro_monthly': 6000,
            'pro_yearly': 60000
        }
    };

    // Default to USD if currency not explicitly defined
    const prices = pricing[currency] || pricing['USD'];
    const key = `${tier}_${interval}`;

    // @ts-ignore
    const amount = prices[key];

    return new Intl.NumberFormat(Localization.getLocales()[0]?.languageTag || 'en-US', {
        style: 'currency',
        currency: currency,
        minimumFractionDigits: currency === 'XAF' ? 0 : 2
    }).format(amount);
};
