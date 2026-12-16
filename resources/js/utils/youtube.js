/**
 * Ekstrak YouTube Video ID dari berbagai format tautan YouTube
 * (watch?v=, youtu.be/, embed/, shorts/, live/).
 */
export function extractYouTubeVideoId(rawUrl) {
    if (!rawUrl || typeof rawUrl !== 'string') {
        return null;
    }

    const trimmed = rawUrl.trim();
    if (!trimmed) {
        return null;
    }

    try {
        const parsed = new URL(trimmed);
        const hostname = parsed.hostname.replace(/^www\./i, '').toLowerCase();

        if (hostname === 'youtu.be') {
            const id = parsed.pathname.split('/').filter(Boolean)[0];
            return id || null;
        }

        if (
            hostname === 'youtube.com' ||
            hostname === 'm.youtube.com' ||
            hostname === 'music.youtube.com' ||
            hostname === 'youtube-nocookie.com'
        ) {
            const vParam = parsed.searchParams.get('v');
            if (vParam) {
                return vParam;
            }

            const segments = parsed.pathname.split('/').filter(Boolean);
            if (segments.length >= 2 && ['embed', 'shorts', 'live', 'v'].includes(segments[0])) {
                return segments[1] || null;
            }
        }
    } catch {
        const match = trimmed.match(
            /(?:youtube\.com\/(?:watch\?.*v=|embed\/|shorts\/|live\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/i
        );
        return match ? match[1] : null;
    }

    return null;
}

/**
 * Bangun URL embed YouTube aman untuk dipakai di iframe.
 */
export function getYouTubeEmbedUrl(rawUrl, { autoplay = false } = {}) {
    const videoId = extractYouTubeVideoId(rawUrl);
    if (!videoId) {
        return null;
    }

    const params = new URLSearchParams({
        rel: '0',
        modestbranding: '1',
    });

    if (autoplay) {
        params.set('autoplay', '1');
    }

    return `https://www.youtube.com/embed/${videoId}?${params.toString()}`;
}

/**
 * Bangun URL thumbnail YouTube standar jika belum ada thumbnail khusus.
 */
export function getYouTubeThumbnailUrl(rawUrl) {
    const videoId = extractYouTubeVideoId(rawUrl);
    return videoId ? `https://img.youtube.com/vi/${videoId}/hqdefault.jpg` : null;
}
