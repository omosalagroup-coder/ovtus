const assert = require("assert");

const baseUrl = process.env.OVTUS_TEST_URL || "http://127.0.0.1:3000";

async function getJson(path) {
  const response = await fetch(`${baseUrl}${path}`);
  assert.ok(response.ok, `${path} should respond successfully`);
  const json = await response.json();
  assert.equal(json.ok, true, `${path} should return ok true`);
  return json.data;
}

async function main() {
  const bills = await getJson("/api/bills/catalog");
  assert.ok(bills.length >= 8, "bill catalog should include core categories");
  const plans = await getJson("/api/esim/plans");
  assert.ok(plans.some((plan) => plan.temporary), "eSIM catalog should include temporary plans");
  const summary = await getJson("/api/admin/summary");
  assert.ok("walletFloat" in summary, "admin summary should expose wallet float");
  const providerHealth = await getJson("/api/admin/provider-health");
  assert.ok(providerHealth.length >= 4, "provider health should include core providers");
  console.log("Ovtus smoke tests passed");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
