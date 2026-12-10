const { handleDecide } = require("./src/engine");

(async () => {
  const c = {
    id: "CUST-11",
    segment: "SALARIED",
    age_band: "26-35",
    account_age_days: 300,
    last_active_days: 1,
    avg_monthly_out: 20000,
    home_geo: "Dhaka",
  };
  const r =
    "If the customer's SIM was swapped 60 minutes ago or less, and it's a transfer to a payee they have never paid before, and on top of both of those either the amount is 50000 Taka or more or the account has already sent 1 or more outgoing payments (transfers, MFS cash-outs, card payments or bill payments) in the 10 minutes before this one, then decline it as an account takeover, freeze the account, and don't check any further rules.";
  const t = "2026-12-10T23:00:00+06:00";

  await handleDecide({
    session_id: "DBG-1",
    seq: 1,
    type: "SESSION_START",
    ts: t,
    received_at: t,
    config: {
      night_start: t,
      night_end: "2026-12-11T05:00:00+06:00",
      hold_capacity_per_hour: 2,
      gap_timeout_ms: 1500,
      accounts: [{ account_id: "ACC-114", customer_id: "CUST-11", balance: 50000 }],
      rules: {
        version: "R-1",
        default: { decision: "APPROVE", reason: "NONE" },
        rules: [{ id: "R-ATO-02", priority: 10, enabled: true, text: r }],
      },
    },
  });

  await handleDecide({
    session_id: "DBG-1",
    seq: 2,
    type: "TRANSFER",
    ts: "2026-12-10T23:02:00+06:00",
    received_at: "2026-12-10T23:02:00+06:00",
    account_id: "ACC-114",
    amount: 1000,
    rail: "NPSB",
    device_id: "DEV-11",
    geo: "Dhaka",
    memo: "prev-out",
    counterparty: { account_id: "EXT-960", bank: "EBL", name: "Known", first_seen: "2025-01-01" },
    customer: c,
  });

  await handleDecide({
    session_id: "DBG-1",
    seq: 3,
    type: "SIM_SWAP",
    ts: "2026-12-10T23:05:00+06:00",
    received_at: "2026-12-10T23:05:00+06:00",
    customer: c,
  });

  const res4 = await handleDecide({
    session_id: "DBG-1",
    seq: 4,
    type: "TRANSFER",
    ts: "2026-12-10T23:08:00+06:00",
    received_at: "2026-12-10T23:08:00+06:00",
    account_id: "ACC-114",
    amount: 5000,
    rail: "NPSB",
    device_id: "DEV-11",
    geo: "Dhaka",
    memo: "under-50k",
    counterparty: { account_id: "EXT-961", bank: "EBL", name: "NewOne", first_seen: null },
    customer: c,
  });

  console.log(JSON.stringify(res4, null, 2));
})();
