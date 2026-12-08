export function apiVersion(date = new Date()) {
    return date.toISOString().slice(0, 10).replaceAll("-", "");
}

export function buildUrl(query, version) {
    return `https://api.wit.ai/message?v=${encodeURIComponent(version)}&q=${encodeURIComponent(query)}`;
}

export function buildCurl(query, version, token = "SERVER_ACCESS_TOKEN") {
    return `curl -H "Authorization: Bearer ${token}" "${buildUrl(query, version)}"`;
}

export function summarize(data) {
    const intents = (data?.intents ?? []).map(({name, confidence}) => ({name, confidence}));
    const entities = Object.values(data?.entities ?? {}).flat()
        .map(({name, role, value, confidence}) => ({name, role, value, confidence}));
    const traits = Object.entries(data?.traits ?? {})
        .flatMap(([name, list]) => list.map(({value, confidence}) => ({name, value, confidence})));
    return {intents, entities, traits};
}

export async function query({text, token, version, fetchImpl = fetch}) {
    const response = await fetchImpl(buildUrl(text, version), {
        headers: {Authorization: `Bearer ${token}`}
    });
    const body = await response.json().catch(() => null);
    return {ok: response.ok, status: response.status, body};
}

export function pushHistory(history, text, limit = 10) {
    return [text, ...history.filter((item) => item !== text)].slice(0, limit);
}
