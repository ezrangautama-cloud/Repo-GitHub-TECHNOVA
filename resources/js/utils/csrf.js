/**
 * Ambil cookie berdasarkan nama.
 */
function getCookie(name) {
    if (typeof document === 'undefined' || !document.cookie) {
        return '';
    }

    const prefix = `${name}=`;
    const parts = document.cookie.split(';');
    for (const part of parts) {
        const trimmed = part.trim();
        if (trimmed.startsWith(prefix)) {
            try {
                return decodeURIComponent(trimmed.slice(prefix.length));
            } catch {
                return trimmed.slice(prefix.length);
            }
        }
    }

    return '';
}

/**
 * Header CSRF / XSRF untuk permintaan fetch ke rute web maupun Sanctum stateful API.
 */
export function buildCsrfHeaders(extra = {}) {
    const xsrfCookie = getCookie('XSRF-TOKEN');
    const metaToken =
        typeof document !== 'undefined'
            ? document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || ''
            : '';

    const headers = {
        Accept: 'application/json',
        ...extra,
    };

    if (xsrfCookie) {
        headers['X-XSRF-TOKEN'] = xsrfCookie;
    }
    if (metaToken) {
        headers['X-CSRF-TOKEN'] = metaToken;
    }

    return headers;
}
