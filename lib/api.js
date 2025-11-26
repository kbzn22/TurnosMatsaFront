const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8080';

export async function apiGet(path) {
    const res = await fetch(`${API_BASE}${path}`);
    if (!res.ok) {
        const text = await res.text();
        throw new Error(text || `GET ${path} failed with ${res.status}`);
    }
    return res.json();
}

export async function apiPost(path, body) {
    const res = await fetch(`${API_BASE}${path}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
    });
    if (!res.ok) {
        let errorMessage = `POST ${path} failed with ${res.status}`;
        try {
            const data = await res.json();
            errorMessage = data.message || data.error || errorMessage;
        } catch {
            // ignore
        }
        throw new Error(errorMessage);
    }
    return res.json();
}

export async function apiDelete(path) {
    const res = await fetch(`${API_BASE}${path}`, { method: 'DELETE' });
    if (!res.ok) {
        const text = await res.text();
        throw new Error(text || `DELETE ${path} failed with ${res.status}`);
    }
    if (res.status === 204) return null;
    try {
        return await res.json();
    } catch {
        return null;
    }

}
export async function apiPut(path, body) {
    const res = await fetch(`${BASE_URL}${path}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
    });

    if (!res.ok) {
        const text = await res.text().catch(() => '');
        throw new Error(text || `HTTP ${res.status}`);
    }
    return res.json();
}
