import { Hono } from "hono";

const NONCE_PATTERN = /^[A-Za-z0-9_-]{1,64}$/;

function toCelsius(from: string, value: number): number {
  if (from === "c") return value;
  if (from === "f") return ((value - 32) * 5) / 9;
  return value - 273.15;
}

function fromCelsius(to: string, celsius: number): number {
  if (to === "c") return celsius;
  if (to === "f") return (celsius * 9) / 5 + 32;
  return celsius + 273.15;
}

function slugify(text: string): string {
  return text
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export const app = new Hono();

app.get("/", (c) =>
  c.json({
    app: "hono-api",
    endpoints: ["/health", "/convert?from=c&to=f&value=20", "/slugify?text=Hello World"],
  }),
);

app.get("/health", (c) => {
  const nonce = c.req.query("nonce");
  if (nonce !== undefined && !NONCE_PATTERN.test(nonce)) {
    return c.json({ error: "invalid nonce" }, 400);
  }
  const body: Record<string, unknown> = { app: "hono-api", status: "ok", checks: {} };
  if (nonce !== undefined) body.nonce = nonce;
  return c.json(body, 200);
});

app.get("/convert", (c) => {
  const from = (c.req.query("from") ?? "").toLowerCase();
  const to = (c.req.query("to") ?? "").toLowerCase();
  const raw = c.req.query("value") ?? "";
  const value = Number(raw);
  const units = ["c", "f", "k"];
  if (!units.includes(from) || !units.includes(to) || raw === "" || !Number.isFinite(value)) {
    return c.json({ error: "use from, to in c|f|k and a numeric value" }, 400);
  }
  const result = fromCelsius(to, toCelsius(from, value));
  return c.json({ from, to, value, result: Math.round(result * 100) / 100 });
});

app.get("/slugify", (c) => {
  const text = c.req.query("text");
  if (!text) {
    return c.json({ error: "text is required" }, 400);
  }
  return c.json({ text, slug: slugify(text) });
});

app.notFound((c) => c.json({ error: "not found" }, 404));
