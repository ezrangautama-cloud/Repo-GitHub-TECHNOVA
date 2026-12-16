export const CATALOG_SORT_OPTIONS = [
    { value: 'latest', label: 'Urutkan: Terbaru' },
    { value: 'oldest', label: 'Urutkan: Terlama' },
    { value: 'price_low', label: 'Harga: Terendah - Tertinggi' },
    { value: 'price_high', label: 'Harga: Tertinggi - Terendah' },
];

export function parseNumericPrice(rawPrice) {
    if (typeof rawPrice === 'number' && Number.isFinite(rawPrice)) {
        return rawPrice;
    }
    if (rawPrice === null || rawPrice === undefined) {
        return 0;
    }
    const digits = String(rawPrice).replace(/[^0-9]/g, '');
    return digits ? Number(digits) : 0;
}

export function formatPriceLabel(rawPrice) {
    const num = parseNumericPrice(rawPrice);
    return num > 0 ? `Rp ${num.toLocaleString('id-ID')}` : 'Gratis';
}

export function sortCatalogItems(items, sortBy = 'latest') {
    const list = [...items];

    const getTime = (item) => {
        if (item.createdAt) {
            const parsed = Date.parse(item.createdAt);
            if (!Number.isNaN(parsed)) {
                return parsed;
            }
        }
        return Number(item.id) || 0;
    };

    return list.sort((a, b) => {
        if (sortBy === 'price_low') {
            const diff = (a.hargaNum ?? 0) - (b.hargaNum ?? 0);
            return diff !== 0 ? diff : getTime(b) - getTime(a);
        }
        if (sortBy === 'price_high') {
            const diff = (b.hargaNum ?? 0) - (a.hargaNum ?? 0);
            return diff !== 0 ? diff : getTime(b) - getTime(a);
        }
        if (sortBy === 'oldest') {
            return getTime(a) - getTime(b);
        }
        return getTime(b) - getTime(a);
    });
}
