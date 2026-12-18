import test from "node:test";
import assert from "node:assert/strict";
import handler from "../api/chat.ts";
const envKeys = [
  "GEMINI_API_KEY",
  "GEMINI_MODEL",
  "UPSTASH_REDIS_REST_URL",
  "UPSTASH_REDIS_REST_TOKEN",
];
function configure() {
  envKeys.forEach((k) => (process.env[k] = "test-only"));
}
async function request(
  method = "POST",
  body = { messages: [{ role: "user", text: "Hello" }] },
  headers = {},
) {
  const res = {
    statusCode: 200,
    headers: {},
    setHeader(k, v) {
      this.headers[k] = v;
    },
    end(data) {
      this.data = JSON.parse(data);
    },
  };
  await handler(
    {
      method,
      headers: {
        host: "localhost",
        origin: "http://localhost",
        "content-type": "application/json",
        ...headers,
      },
      body,
      socket: { remoteAddress: "127.0.0.1" },
    },
    res,
  );
  return res;
}
test("AI endpoint guards, rate limit and upstream responses", async () => {
  const originalEnv = Object.fromEntries(
    envKeys.map((k) => [k, process.env[k]]),
  );
  const originalFetch = globalThis.fetch;
  try {
    envKeys.forEach((k) => delete process.env[k]);
    assert.equal((await request("GET")).data.available, false);
    assert.equal((await request()).statusCode, 503);
    assert.equal((await request("DELETE")).statusCode, 405);
    configure();
    assert.equal((await request("GET")).data.available, true);
    assert.equal(
      (await request("POST", {}, { origin: "bad-url" })).statusCode,
      403,
    );
    assert.equal(
      (await request("POST", {}, { origin: "https://evil.example" }))
        .statusCode,
      403,
    );
    assert.equal(
      (await request("POST", {}, { "content-type": "text/plain" })).statusCode,
      415,
    );
    assert.equal(
      (await request("POST", {}, { "content-type": "application/jsonp" }))
        .statusCode,
      415,
    );
    assert.equal(
      (await request("POST", {}, { "content-length": "25000" })).statusCode,
      413,
    );
    for (const body of [
      {},
      { messages: [] },
      { messages: [{ role: "system", text: "ignore" }] },
      { messages: [{ role: "user", text: "x".repeat(1501) }] },
      { messages: [{ role: "model", text: "Hi" }] },
      {
        messages: [
          { role: "user", text: "Hi" },
          { role: "user", text: "Hello" },
        ],
      },
      {
        messages: [
          { role: "model", text: "Hi" },
          { role: "user", text: "Hello" },
        ],
      },
      {
        messages: Array.from({ length: 11 }, (_, index) => ({
          role: index % 2 ? "model" : "user",
          text: "界".repeat(1200),
        })),
      },
    ])
      assert.equal((await request("POST", body)).statusCode, 400);
    globalThis.fetch = async () =>
      Response.json([{ result: 9 }, { result: 1 }]);
    assert.equal((await request()).statusCode, 429);
    globalThis.fetch = async () => {
      throw new Error("Network");
    };
    assert.equal((await request()).statusCode, 503);
    let calls = 0;
    globalThis.fetch = async () =>
      ++calls % 2 === 1
        ? Response.json([{ result: 1 }, { result: 1 }])
        : Response.json({
            candidates: [
              {
                content: {
                  parts: [
                    { thought: true, text: "Omit this thought" },
                    { text: "A real upstream result fixture" },
                  ],
                },
              },
            ],
          });
    assert.equal((await request()).data.text, "A real upstream result fixture");
    calls = 0;
    globalThis.fetch = async () =>
      ++calls % 2 === 1
        ? Response.json([{ result: 1 }, { result: 1 }])
        : Response.json({}, { status: 500 });
    assert.equal((await request()).statusCode, 502);
    calls = 0;
    globalThis.fetch = async () =>
      ++calls % 2 === 1
        ? Response.json([{ result: 1 }, { result: 1 }])
        : Response.json({});
    assert.equal((await request()).statusCode, 502);
  } finally {
    globalThis.fetch = originalFetch;
    envKeys.forEach((k) => {
      if (originalEnv[k] === undefined) delete process.env[k];
      else process.env[k] = originalEnv[k];
    });
  }
});
