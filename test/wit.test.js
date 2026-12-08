import test from "node:test";
import assert from "node:assert/strict";
import {apiVersion, buildCurl, buildUrl, pushHistory, query, summarize} from "../src/wit.js";

test("apiVersion strips every dash", () => {
    assert.equal(apiVersion(new Date("2026-12-08T10:00:00Z")), "20261208");
});

test("buildUrl encodes the query", () => {
    assert.equal(buildUrl("a b&c", "20261208"), "https://api.wit.ai/message?v=20261208&q=a%20b%26c");
});

test("buildCurl uses a placeholder token", () => {
    assert.match(buildCurl("hi", "20261208"), /Bearer SERVER_ACCESS_TOKEN.*q=hi/);
});

test("summarize flattens intents, entities and traits", () => {
    const result = summarize({
        intents: [{id: "1", name: "greet", confidence: 0.9}],
        entities: {"city:city": [{name: "city", role: "city", value: "Sydney", confidence: 0.8}]},
        traits: {wit$sentiment: [{value: "positive", confidence: 0.7}]}
    });
    assert.deepEqual(result.intents, [{name: "greet", confidence: 0.9}]);
    assert.equal(result.entities[0].value, "Sydney");
    assert.deepEqual(result.traits, [{name: "wit$sentiment", value: "positive", confidence: 0.7}]);
});

test("summarize tolerates an empty body", () => {
    assert.deepEqual(summarize(null), {intents: [], entities: [], traits: []});
});

test("pushHistory dedupes and caps", () => {
    assert.deepEqual(pushHistory(["a", "b"], "b"), ["b", "a"]);
    assert.equal(pushHistory(Array.from({length: 10}, (_, i) => String(i)), "new").length, 10);
});

test("query sends the bearer token and returns status", async () => {
    let seen;
    const fetchImpl = async (url, options) => {
        seen = {url, options};
        return {ok: false, status: 401, json: async () => ({error: "bad token"})};
    };
    const result = await query({text: "hi", token: "T", version: "20261208", fetchImpl});
    assert.equal(seen.options.headers.Authorization, "Bearer T");
    assert.deepEqual(result, {ok: false, status: 401, body: {error: "bad token"}});
});
