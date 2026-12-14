const LEVEL_MAP = {
    BEGINNER: 'Pemula',
    PEMULA: 'Pemula',
    INTERMEDIATE: 'Menengah',
    MENENGAH: 'Menengah',
    ADVANCED: 'Lanjut',
    LANJUTAN: 'Lanjut',
    LANJUT: 'Lanjut',
};

export function formatLevelLabel(rawLevel, fallback = 'Pemula') {
    if (!rawLevel || !String(rawLevel).trim()) {
        return fallback;
    }

    return String(rawLevel)
        .split(',')
        .map((part) => {
            const trimmed = part.trim();
            return LEVEL_MAP[trimmed.toUpperCase()] || trimmed;
        })
        .filter(Boolean)
        .join(', ');
}
