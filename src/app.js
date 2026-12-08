import {apiVersion, buildCurl, pushHistory, query, summarize} from "./wit.js";

const $ = (id) => document.getElementById(id);
const store = {
    get: (key, fallback) => localStorage.getItem(key) ?? fallback,
    set: (key, value) => localStorage.setItem(key, value)
};
let history = JSON.parse(store.get("history", "[]"));
let lastBody = null;

function renderSummary({intents, entities, traits}) {
    const rows = [
        ...intents.map((i) => ["intent", i.name, i.confidence]),
        ...entities.map((e) => [`entity ${e.name}`, String(e.value), e.confidence]),
        ...traits.map((t) => [`trait ${t.name}`, String(t.value), t.confidence])
    ];
    const body = $("summary");
    body.replaceChildren();
    for (const row of rows) {
        const tr = document.createElement("tr");
        [row[0], row[1], `${Math.round(row[2] * 100)}%`].forEach((cell) => {
            const td = document.createElement("td");
            td.textContent = cell;
            tr.append(td);
        });
        body.append(tr);
    }
    $("summary-box").hidden = rows.length === 0;
}

function renderHistory() {
    const list = $("history");
    list.replaceChildren();
    for (const text of history) {
        const item = document.createElement("li");
        const button = document.createElement("button");
        button.type = "button";
        button.className = "link";
        button.textContent = text;
        button.addEventListener("click", () => {
            $("text").value = text;
            run();
        });
        item.append(button);
        list.append(item);
    }
    $("history-box").hidden = history.length === 0;
}

function showResponse(text) {
    $("response").textContent = text;
}

async function run() {
    const text = $("text").value.trim();
    const token = $("token").value.trim();
    if (!token) return showResponse("Enter your Server Access Token first.");
    if (!text) return showResponse("Enter a query.");
    store.set("token", token);
    store.set("version", $("version").value);
    showResponse("Loading ...");
    try {
        const {ok, status, body} = await query({text, token, version: $("version").value});
        lastBody = body;
        showResponse(`HTTP ${status}${ok ? "" : " (error)"}\n\n${JSON.stringify(body, undefined, 2)}`);
        renderSummary(ok ? summarize(body) : {intents: [], entities: [], traits: []});
        history = pushHistory(history, text);
        store.set("history", JSON.stringify(history));
        renderHistory();
    } catch (error) {
        lastBody = null;
        showResponse(`Request failed: ${error.message}`);
    }
}

async function copy(value, button) {
    await navigator.clipboard.writeText(value);
    const label = button.textContent;
    button.textContent = "Copied";
    setTimeout(() => (button.textContent = label), 1200);
}

$("token").value = store.get("token", "");
$("version").value = store.get("version", apiVersion());
$("form").addEventListener("submit", (event) => {
    event.preventDefault();
    run();
});
$("copy-response").addEventListener("click", (event) =>
    lastBody && copy(JSON.stringify(lastBody, undefined, 2), event.currentTarget));
$("copy-curl").addEventListener("click", (event) =>
    copy(buildCurl($("text").value, $("version").value), event.currentTarget));
renderHistory();
