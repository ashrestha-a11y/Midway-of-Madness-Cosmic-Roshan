import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import catalog from "./catalog.json" with { type: "json" };
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
const p = await browser.newPage({ viewport: { width: 375, height: 800 } });
p.setDefaultTimeout(3000);
const email = "test@example.com",
  pass = "example-test-only";
const user = { email, id: "test", aud: "authenticated", role: "authenticated" };
const calls = [];
await p.route("https://**", (r) => r.abort());
await p.route("**/rest/v1/**", (r) => r.fulfill({ json: [] }));
await p.route("**/auth/v1/**", (r) => {
  const path = new URL(r.request().url()).pathname.split("/").pop();
  calls.push(path);
  return r.fulfill({
    json:
      (path === "token" || path === "signup")
        ? {
            access_token: "test",
            refresh_token: "test",
            expires_in: 3600,
            token_type: "bearer",
            user,
          }
        : path === "recover"
          ? {}
          : user,
  });
});
await p.goto("http://127.0.0.1:4173/");
const button = (name) => p.getByRole("button", { name, exact: true }).click();
const fill = (name, v) => p.locator('[name="' + name + '"]').fill(v);
await button("Sign up");
await fill("email", email);
await fill("password", pass);
await fill("repeat", "bad");
await button("Create account");
await p.getByText("Passwords do not match.").waitFor();
await fill("repeat", pass);
await button("Create account");
await p.locator(".workspace:not([inert])").waitFor();
await button("Sign out");
await fill("email", email);
await fill("password", pass);
await p.locator("button[type=submit]").click();
await p.locator(".workspace:not([inert])").waitFor();
await button("Set password");
await fill("password", pass + "2");
await fill("repeat", pass + "2");
await button("Save password");
await p.getByText(/Password saved/).waitFor();
assert(calls.includes("signup") && calls.includes("token") && !calls.includes("recover"));
await button("Sign out");
await button("Continue as guest");
await p.locator(".quick").waitFor();
console.log("Mock password flow passed");
await browser.close();
