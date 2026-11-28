export async function request(path, options = {}) {
    const res = await fetch(`/api${path}`, {
        headers: { 'Content-Type': 'application/json' },
        ...options,
    });

    const data = await res.json().catch(() => null);

    if (!res.ok) throw new Error(data?.error ?? 'Something went wrong');

    return data;
}
