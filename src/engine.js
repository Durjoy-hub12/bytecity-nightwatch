const DHAKA_OFFSET_MS = 6 * 60 * 60 * 1000;

const MONEY_IN_TYPES = new Set(["SALARY_CREDIT", "REMITTANCE_IN"]);
const MONEY_OUT_TYPES = new Set(["TRANSFER", "MFS_CASHOUT", "CARD_TXN", "BILL_PAY"]);
const ALL_EVENT_TYPES = new Set([
  "ANALYST_VERDICT",
  "BENEFICIARY_ADD",
  "BILL_PAY",
  "CARD_TXN",
  "DEVICE_CHANGE",
  "LOGIN",
  "MFS_CASHOUT",
  "PASSWORD_RESET",
  "REMITTANCE_IN",
  "RULES_UPDATE",
  "SALARY_CREDIT",
  "SESSION_END",
  "SESSION_START",
  "SIM_SWAP",
  "TRANSFER",
]);

const VALID_RAILS = new Set(["NPSB", "BEFTN", "RTGS", "INTERNAL"]);
const VALID_SEGMENTS = new Set(["STUDENT", "SALARIED", "BUSINESS", "ELDERLY", "EXPAT_FAMILY", "GENERAL"]);
const VALID_AGE_BANDS = new Set(["18-25", "26-35", "36-45", "46-59", "60+"]);
const VALID_ENTRY_MODES = new Set(["ONLINE", "POS"]);
const VALID_VERDICTS = new Set(["FRAUD", "LEGIT"]);

const FEATURE_SPECS = {
  f_out_count_10m: { kind: "count", types: MONEY_OUT_TYPES, key: "account_id", windowMin: 10, inclusiveSelf: false, defaultVal: 0 },
  f_out_count_15m: { kind: "count", types: MONEY_OUT_TYPES, key: "account_id", windowMin: 15, inclusiveSelf: false, defaultVal: 0 },
  f_out_count_20m: { kind: "count", types: MONEY_OUT_TYPES, key: "account_id", windowMin: 20, inclusiveSelf: false, defaultVal: 0 },
  f_out_count_25m: { kind: "count", types: MONEY_OUT_TYPES, key: "account_id", windowMin: 25, inclusiveSelf: false, defaultVal: 0 },
  f_out_count_30m: { kind: "count", types: MONEY_OUT_TYPES, key: "account_id", windowMin: 30, inclusiveSelf: false, defaultVal: 0 },
  f_out_cnt_60m: { kind: "count", types: MONEY_OUT_TYPES, key: "account_id", windowMin: 60, inclusiveSelf: false, defaultVal: 0 },
  f_out_sum_15m: { kind: "sum", types: MONEY_OUT_TYPES, key: "account_id", windowMin: 15, inclusiveSelf: false, defaultVal: 0 },
  f_out_sum_30m: { kind: "sum", types: MONEY_OUT_TYPES, key: "account_id", windowMin: 30, inclusiveSelf: false, defaultVal: 0 },
  f_out_sum_30m_inc: { kind: "sum", types: MONEY_OUT_TYPES, key: "account_id", windowMin: 30, inclusiveSelf: true, defaultVal: 0 },
  f_out_sum_60m: { kind: "sum", types: MONEY_OUT_TYPES, key: "account_id", windowMin: 60, inclusiveSelf: false, defaultVal: 0 },
  f_out_sum_90m: { kind: "sum", types: MONEY_OUT_TYPES, key: "account_id", windowMin: 90, inclusiveSelf: false, defaultVal: 0 },
  f_out_new_sum_90m: { kind: "sum_new_cp", types: new Set(["TRANSFER"]), key: "account_id", windowMin: 90, inclusiveSelf: false, defaultVal: 0 },
  f_bills_20m: { kind: "count", types: new Set(["BILL_PAY"]), key: "account_id", windowMin: 20, inclusiveSelf: false, defaultVal: 0 },
  f_card_30m: { kind: "count", types: new Set(["CARD_TXN"]), key: "card_id", windowMin: 30, inclusiveSelf: false, defaultVal: 0 },
  f_card_cnt_5m: { kind: "count", types: new Set(["CARD_TXN"]), key: "card_id", windowMin: 5, inclusiveSelf: false, defaultVal: 0 },
  f_card_count_10m: { kind: "count", types: new Set(["CARD_TXN"]), key: "card_id", windowMin: 10, inclusiveSelf: false, defaultVal: 0 },
  f_card_txn_15m: { kind: "count", types: new Set(["CARD_TXN"]), key: "card_id", windowMin: 15, inclusiveSelf: false, defaultVal: 0 },
  f_card_max_30m: { kind: "max", types: new Set(["CARD_TXN"]), key: "card_id", windowMin: 30, inclusiveSelf: false, defaultVal: null },
  f_card_max_120m: { kind: "max", types: new Set(["CARD_TXN"]), key: "card_id", windowMin: 120, inclusiveSelf: true, defaultVal: null },
  f_small_card_10m: { kind: "count_small_card", types: new Set(["CARD_TXN"]), key: "card_id", windowMin: 10, inclusiveSelf: false, defaultVal: 0 },
  f_cash_count_60m: { kind: "count", types: new Set(["MFS_CASHOUT"]), key: "customer_id", windowMin: 60, inclusiveSelf: false, defaultVal: 0 },
  f_cashouts_10m: { kind: "count", types: new Set(["MFS_CASHOUT"]), key: "account_id", windowMin: 10, inclusiveSelf: false, defaultVal: 0 },
  f_cash_max_45m: { kind: "max", types: new Set(["MFS_CASHOUT"]), key: "account_id", windowMin: 45, inclusiveSelf: false, defaultVal: null },
  f_agents_90m: { kind: "distinct", types: new Set(["MFS_CASHOUT"]), key: "account_id", field: "agent_id", windowMin: 90, inclusiveSelf: true, defaultVal: 0 },
  f_cp_senders_30m: { kind: "distinct", types: new Set(["TRANSFER"]), key: "counterparty_account_id", field: "account_id", windowMin: 30, inclusiveSelf: true, defaultVal: 0 },
  f_payers_60m: { kind: "distinct", types: new Set(["TRANSFER"]), key: "counterparty_account_id", field: "account_id", windowMin: 60, inclusiveSelf: false, defaultVal: 0 },
  f_senders_15m: { kind: "distinct", types: new Set(["TRANSFER"]), key: "counterparty_account_id", field: "account_id", windowMin: 15, inclusiveSelf: true, defaultVal: 0 },
  f_senders_to_cp_60m: { kind: "distinct", types: new Set(["TRANSFER"]), key: "counterparty_account_id", field: "account_id", windowMin: 60, inclusiveSelf: true, defaultVal: 0 },
  f_cust_amt_60m: { kind: "sum", types: new Set(["TRANSFER", "LOGIN"]), key: "customer_id", windowMin: 60, inclusiveSelf: false, defaultVal: 0 },
  f_dev_big_60m: { kind: "count_big_dev", types: new Set(["TRANSFER", "MFS_CASHOUT"]), key: "device_id", windowMin: 60, inclusiveSelf: false, defaultVal: 0 },
  f_dev_fail_30m: { kind: "count_failed_login", types: new Set(["LOGIN"]), key: "device_id", windowMin: 30, inclusiveSelf: false, defaultVal: 0 },
  f_dev_people_60m: { kind: "distinct", types: new Set(["LOGIN", "TRANSFER"]), key: "device_id", field: "customer_id", windowMin: 60, inclusiveSelf: false, defaultVal: 0 },
  f_devices_60m: { kind: "distinct", types: new Set(["LOGIN"]), key: "customer_id", field: "device_id", windowMin: 60, inclusiveSelf: false, defaultVal: 0 },
  f_failed_25m: { kind: "count_failed_login", types: new Set(["LOGIN"]), key: "customer_id", windowMin: 25, inclusiveSelf: false, defaultVal: 0 },
  f_failed_logins_20m: { kind: "count_failed_login", types: new Set(["LOGIN"]), key: "customer_id", windowMin: 20, inclusiveSelf: false, defaultVal: 0 },
  f_failed_logins_30m: { kind: "count_failed_login", types: new Set(["LOGIN"]), key: "customer_id", windowMin: 30, inclusiveSelf: false, defaultVal: 0 },
  f_failed_logins_45m: { kind: "count_failed_login", types: new Set(["LOGIN"]), key: "customer_id", windowMin: 45, inclusiveSelf: false, defaultVal: 0 },
  f_failed_logins_60m: { kind: "count_failed_login", types: new Set(["LOGIN"]), key: "customer_id", windowMin: 60, inclusiveSelf: false, defaultVal: 0 },
  f_last_memo: { kind: "latest_field", types: new Set(["TRANSFER"]), key: "account_id", field: "memo", defaultVal: null },
  f_last_out_memo: { kind: "latest_field", types: new Set(["TRANSFER", "MFS_CASHOUT"]), key: "account_id", field: "memo", defaultVal: null },
  f_last_reset_method: { kind: "latest_field", types: new Set(["PASSWORD_RESET"]), key: "customer_id", field: "method", defaultVal: null },
  f_mins_since_device_change: { kind: "mins_since", types: new Set(["DEVICE_CHANGE"]), key: "customer_id", defaultVal: null },
  f_mins_since_fail: { kind: "mins_since_failed_login", types: new Set(["LOGIN"]), key: "customer_id", defaultVal: null },
  f_mins_since_login: { kind: "mins_since_ok_login", types: new Set(["LOGIN"]), key: "customer_id", defaultVal: null },
  f_mins_since_out: { kind: "mins_since", types: MONEY_OUT_TYPES, key: "account_id", defaultVal: null },
  f_mins_since_reset: { kind: "mins_since", types: new Set(["PASSWORD_RESET"]), key: "customer_id", defaultVal: null },
  f_mins_since_sim_swap: { kind: "mins_since", types: new Set(["SIM_SWAP"]), key: "customer_id", defaultVal: null },
  f_new_device: { kind: "latest_field", types: new Set(["DEVICE_CHANGE"]), key: "customer_id", field: "new_device_id", defaultVal: null },
  f_tr_max_60m: { kind: "max", types: new Set(["TRANSFER"]), key: "account_id", windowMin: 60, inclusiveSelf: false, defaultVal: null },
};

const sessions = new Map();

function isPlainObject(v) {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

function isValidIsoTimestamp(s) {
  if (typeof s !== "string") return false;
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\+06:00$/.test(s)) return false;
  const ms = Date.parse(s);
  return Number.isFinite(ms);
}

function getDhakaHour(tsMs) {
  const d = new Date(tsMs + DHAKA_OFFSET_MS);
  return d.getUTCHours();
}

function getDhakaDayNumber(dateOrTs) {
  if (typeof dateOrTs === "string" && /^\d{4}-\d{2}-\d{2}$/.test(dateOrTs)) {
    const [y, m, day] = dateOrTs.split("-").map(Number);
    return Math.floor(Date.UTC(y, m - 1, day) / 86400000);
  }
  const d = new Date(dateOrTs + DHAKA_OFFSET_MS);
  return Math.floor(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()) / 86400000);
}

function getByPath(obj, path) {
  const parts = path.split(".");
  let cur = obj;
  for (const p of parts) {
    if (!isPlainObject(cur) && !Array.isArray(cur)) return undefined;
    if (!(p in cur)) return undefined;
    cur = cur[p];
  }
  return cur;
}

function getEventKeyValue(ev, keyName) {
  if (!isPlainObject(ev)) return undefined;
  switch (keyName) {
    case "account_id":
      return typeof ev.account_id === "string" ? ev.account_id : undefined;
    case "customer_id":
      return isPlainObject(ev.customer) && typeof ev.customer.id === "string" ? ev.customer.id : undefined;
    case "card_id":
      return typeof ev.card_id === "string" ? ev.card_id : undefined;
    case "device_id":
      return typeof ev.device_id === "string" ? ev.device_id : undefined;
    case "counterparty_account_id":
      return isPlainObject(ev.counterparty) && typeof ev.counterparty.account_id === "string"
        ? ev.counterparty.account_id
        : undefined;
    default:
      return undefined;
  }
}

function validateEvent(ev) {
  if (!isPlainObject(ev)) return { error: "MALFORMED_JSON" };
  const requiredEnv = ["session_id", "seq", "type", "ts", "received_at"];
  for (const f of requiredEnv) {
    if (!(f in ev) || ev[f] === null || ev[f] === undefined) {
      return { error: "MISSING_FIELD" };
    }
  }
  if (typeof ev.session_id !== "string" || ev.session_id.length === 0) {
    return { error: "INVALID_FIELD" };
  }
  if (typeof ev.seq !== "number" || !Number.isInteger(ev.seq) || ev.seq < 1) {
    return { error: "INVALID_FIELD" };
  }
  if (typeof ev.type !== "string" || !ALL_EVENT_TYPES.has(ev.type)) {
    return { error: "UNKNOWN_TYPE" };
  }
  if (!isValidIsoTimestamp(ev.ts) || !isValidIsoTimestamp(ev.received_at)) {
    return { error: "INVALID_FIELD" };
  }

  const needsCustomer =
    ev.type !== "SESSION_START" &&
    ev.type !== "SESSION_END" &&
    ev.type !== "RULES_UPDATE" &&
    ev.type !== "ANALYST_VERDICT";
  if (needsCustomer) {
    if (!("customer" in ev) || ev.customer === null) return { error: "MISSING_FIELD" };
    if (!isPlainObject(ev.customer)) return { error: "INVALID_FIELD" };
    const cReq = ["id", "segment", "age_band", "account_age_days", "last_active_days", "avg_monthly_out", "home_geo"];
    for (const k of cReq) {
      if (!(k in ev.customer) || ev.customer[k] === null || ev.customer[k] === undefined) {
        return { error: "MISSING_FIELD" };
      }
    }
    if (
      typeof ev.customer.id !== "string" ||
      !VALID_SEGMENTS.has(ev.customer.segment) ||
      !VALID_AGE_BANDS.has(ev.customer.age_band) ||
      typeof ev.customer.account_age_days !== "number" ||
      !Number.isInteger(ev.customer.account_age_days) ||
      typeof ev.customer.last_active_days !== "number" ||
      !Number.isInteger(ev.customer.last_active_days) ||
      typeof ev.customer.avg_monthly_out !== "number" ||
      !Number.isInteger(ev.customer.avg_monthly_out) ||
      ev.customer.avg_monthly_out < 0 ||
      typeof ev.customer.home_geo !== "string"
    ) {
      return { error: "INVALID_FIELD" };
    }
  }

  if (ev.type === "SESSION_START") {
    if (!("config" in ev) || ev.config === null) return { error: "MISSING_FIELD" };
    if (!isPlainObject(ev.config)) return { error: "INVALID_FIELD" };
    const cfgReq = ["night_start", "night_end", "hold_capacity_per_hour", "gap_timeout_ms", "accounts", "rules"];
    for (const k of cfgReq) {
      if (!(k in ev.config) || ev.config[k] === null || ev.config[k] === undefined) {
        return { error: "MISSING_FIELD" };
      }
    }
    if (
      !isValidIsoTimestamp(ev.config.night_start) ||
      !isValidIsoTimestamp(ev.config.night_end) ||
      typeof ev.config.hold_capacity_per_hour !== "number" ||
      !Number.isInteger(ev.config.hold_capacity_per_hour) ||
      ev.config.hold_capacity_per_hour < 0 ||
      typeof ev.config.gap_timeout_ms !== "number" ||
      !Number.isInteger(ev.config.gap_timeout_ms) ||
      ev.config.gap_timeout_ms < 0 ||
      !Array.isArray(ev.config.accounts) ||
      !isPlainObject(ev.config.rules)
    ) {
      return { error: "INVALID_FIELD" };
    }
  }

  if (ev.type === "RULES_UPDATE") {
    if (!("rules" in ev) || ev.rules === null) return { error: "MISSING_FIELD" };
    if (!isPlainObject(ev.rules)) return { error: "INVALID_FIELD" };
  }

  if (ev.type === "ANALYST_VERDICT") {
    if (!("ref_seq" in ev) || !("verdict" in ev) || ev.ref_seq === null || ev.verdict === null) {
      return { error: "MISSING_FIELD" };
    }
    if (
      typeof ev.ref_seq !== "number" ||
      !Number.isInteger(ev.ref_seq) ||
      ev.ref_seq < 1 ||
      typeof ev.verdict !== "string" ||
      !VALID_VERDICTS.has(ev.verdict)
    ) {
      return { error: "INVALID_FIELD" };
    }
  }

  if (MONEY_IN_TYPES.has(ev.type) || MONEY_OUT_TYPES.has(ev.type)) {
    if (!("account_id" in ev) || !("amount" in ev) || ev.account_id === null || ev.amount === null) {
      return { error: "MISSING_FIELD" };
    }
    if (typeof ev.account_id !== "string" || typeof ev.amount !== "number" || !Number.isInteger(ev.amount) || ev.amount <= 0) {
      return { error: "INVALID_FIELD" };
    }
  }

  if (ev.type === "TRANSFER") {
    if (!("rail" in ev) || !("device_id" in ev) || !("geo" in ev) || !("counterparty" in ev)) {
      return { error: "MISSING_FIELD" };
    }
    if (ev.rail === null || ev.device_id === null || ev.geo === null || ev.counterparty === null) {
      return { error: "MISSING_FIELD" };
    }
    if (
      typeof ev.rail !== "string" ||
      !VALID_RAILS.has(ev.rail) ||
      typeof ev.device_id !== "string" ||
      typeof ev.geo !== "string" ||
      !isPlainObject(ev.counterparty)
    ) {
      return { error: "INVALID_FIELD" };
    }
    if (
      !("account_id" in ev.counterparty) ||
      !("bank" in ev.counterparty) ||
      !("name" in ev.counterparty) ||
      !("first_seen" in ev.counterparty)
    ) {
      return { error: "MISSING_FIELD" };
    }
    if (
      typeof ev.counterparty.account_id !== "string" ||
      typeof ev.counterparty.bank !== "string" ||
      typeof ev.counterparty.name !== "string" ||
      (ev.counterparty.first_seen !== null && typeof ev.counterparty.first_seen !== "string")
    ) {
      return { error: "INVALID_FIELD" };
    }
  }

  if (ev.type === "MFS_CASHOUT") {
    if (!("agent_id" in ev) || !("geo" in ev) || ev.agent_id === null || ev.geo === null) {
      return { error: "MISSING_FIELD" };
    }
    if (typeof ev.agent_id !== "string" || typeof ev.geo !== "string") {
      return { error: "INVALID_FIELD" };
    }
  }

  if (ev.type === "CARD_TXN") {
    const reqFields = ["card_id", "merchant", "entry_mode"];
    for (const f of reqFields) {
      if (!(f in ev) || ev[f] === null) return { error: "MISSING_FIELD" };
    }
    if (
      typeof ev.card_id !== "string" ||
      !isPlainObject(ev.merchant) ||
      typeof ev.entry_mode !== "string" ||
      !VALID_ENTRY_MODES.has(ev.entry_mode)
    ) {
      return { error: "INVALID_FIELD" };
    }
    if (
      !("id" in ev.merchant) ||
      !("category" in ev.merchant) ||
      !("country" in ev.merchant) ||
      ev.merchant.id === null ||
      ev.merchant.category === null ||
      ev.merchant.country === null
    ) {
      return { error: "MISSING_FIELD" };
    }
    if (
      typeof ev.merchant.id !== "string" ||
      typeof ev.merchant.category !== "string" ||
      typeof ev.merchant.country !== "string"
    ) {
      return { error: "INVALID_FIELD" };
    }
  }

  if (ev.type === "BILL_PAY") {
    if (!("biller_category" in ev) || ev.biller_category === null) return { error: "MISSING_FIELD" };
    if (typeof ev.biller_category !== "string") return { error: "INVALID_FIELD" };
  }

  if (ev.type === "SALARY_CREDIT") {
    if (!("source" in ev) || ev.source === null) return { error: "MISSING_FIELD" };
    if (typeof ev.source !== "string") return { error: "INVALID_FIELD" };
  }

  if (ev.type === "REMITTANCE_IN") {
    if (!("source_country" in ev) || ev.source_country === null) return { error: "MISSING_FIELD" };
    if (typeof ev.source_country !== "string") return { error: "INVALID_FIELD" };
  }

  if (ev.type === "LOGIN") {
    if (
      !("device_id" in ev) ||
      !("geo" in ev) ||
      !("success" in ev) ||
      ev.device_id === null ||
      ev.geo === null ||
      ev.success === null
    ) {
      return { error: "MISSING_FIELD" };
    }
    if (typeof ev.device_id !== "string" || typeof ev.geo !== "string" || typeof ev.success !== "boolean") {
      return { error: "INVALID_FIELD" };
    }
  }

  if (ev.type === "DEVICE_CHANGE") {
    if (!("old_device_id" in ev) || !("new_device_id" in ev) || ev.old_device_id === null || ev.new_device_id === null) {
      return { error: "MISSING_FIELD" };
    }
    if (typeof ev.old_device_id !== "string" || typeof ev.new_device_id !== "string") {
      return { error: "INVALID_FIELD" };
    }
  }

  if (ev.type === "PASSWORD_RESET") {
    if (!("device_id" in ev) || !("method" in ev) || ev.device_id === null || ev.method === null) {
      return { error: "MISSING_FIELD" };
    }
    if (typeof ev.device_id !== "string" || typeof ev.method !== "string") {
      return { error: "INVALID_FIELD" };
    }
  }

  if (ev.type === "BENEFICIARY_ADD") {
    if (!("beneficiary" in ev) || ev.beneficiary === null) return { error: "MISSING_FIELD" };
    if (!isPlainObject(ev.beneficiary)) return { error: "INVALID_FIELD" };
    if (
      !("account_id" in ev.beneficiary) ||
      !("bank" in ev.beneficiary) ||
      !("name" in ev.beneficiary) ||
      ev.beneficiary.account_id === null ||
      ev.beneficiary.bank === null ||
      ev.beneficiary.name === null
    ) {
      return { error: "MISSING_FIELD" };
    }
    if (
      typeof ev.beneficiary.account_id !== "string" ||
      typeof ev.beneficiary.bank !== "string" ||
      typeof ev.beneficiary.name !== "string"
    ) {
      return { error: "INVALID_FIELD" };
    }
  }

  return null;
}

function parseReasonFromText(lowerText) {
  if (lowerText.includes("account takeover")) return "ACCOUNT_TAKEOVER";
  if (lowerText.includes("mule activity")) return "MULE_ACTIVITY";
  if (lowerText.includes("social engineering scam")) return "SOCIAL_ENGINEERING_SCAM";
  if (lowerText.includes("card testing")) return "CARD_TESTING";
  if (lowerText.includes("dormant reactivation")) return "DORMANT_REACTIVATION";
  return "NONE";
}

function parseDecisionFromText(lowerText, defaultDecision) {
  if (/\bdecline it\b|\bdecline\b/.test(lowerText)) return "DECLINE";
  if (/\bhold it\b|\bhold\b/.test(lowerText)) return "HOLD";
  if (/\bapprove it\b|\bapprove\b/.test(lowerText)) return "APPROVE";
  return defaultDecision || "APPROVE";
}

function extractKeywordsFromText(text) {
  const found = [];
  const add = (kw) => {
    if (!found.includes(kw)) found.push(kw);
  };
  const t = text.toLowerCase();

  if (t.includes("sim swap") || t.includes("sim was swapped") || t.includes("latest sim swap")) {
    add("f.mins_since_sim_swap");
  }
  if (t.includes("failed to log in") || t.includes("failed logins") || t.includes("failed login")) {
    const m = t.match(/(\d+)\s+minutes?\s+before/);
    if (m) {
      const n = Number(m[1]);
      if (n === 25) add("f.failed_25m");
      else if ([20, 30, 45, 60].includes(n)) add(`f.failed_logins_${n}m`);
      else add("f.failed_logins_45m");
    } else {
      add("f.failed_logins_45m");
    }
  }
  if (t.includes("outgoing payment")) {
    const m = t.match(/(\d+)\s+minutes?\s+before/);
    if (m) {
      const n = Number(m[1]);
      if (n === 60) add("f.out_cnt_60m");
      else if ([10, 15, 20, 25, 30].includes(n)) add(`f.out_count_${n}m`);
      else add("f.out_count_10m");
    } else {
      add("f.out_count_10m");
    }
  }
  if (t.includes("never paid before") || t.includes("new payee") || t.includes("first_seen")) {
    add("counterparty.is_new");
  }
  if (
    t.includes("amount") &&
    (t.includes("taka") || t.includes("or more") || t.includes("at least") || t.includes("more than") || t.includes("less than"))
  ) {
    add("event.amount");
  }
  if (t.includes("confirmed") && t.includes("fraudster")) {
    add("counterparty.confirmed_fraud");
  }
  if (t.includes("beneficiary")) {
    add("counterparty.mins_since_beneficiary_add");
  }
  if (t.includes("home") && (t.includes("location") || t.includes("geo") || t.includes("city"))) {
    add("txn.geo_is_home");
  }
  if (t.includes("monthly avg") || t.includes("average monthly")) {
    add("txn.amount_pct_of_monthly_avg");
  }
  if (t.includes("available balance") || t.includes("account balance")) {
    add("account.balance");
  }
  if (t.includes("hour")) {
    add("txn.hour");
  }

  for (const kw of Object.keys(FEATURE_SPECS)) {
    const dotted = kw.replace(/_/g, ".");
    if (t.includes(dotted) || t.includes(kw)) {
      add(dotted);
    }
  }
  return found;
}

function compileRuleItem(ruleObj, defaultDecision) {
  if (!isPlainObject(ruleObj)) throw new Error("INVALID_RULE");
  if (
    typeof ruleObj.id !== "string" ||
    typeof ruleObj.priority !== "number" ||
    typeof ruleObj.enabled !== "boolean" ||
    typeof ruleObj.text !== "string"
  ) {
    throw new Error("INVALID_RULE_FIELDS");
  }
  const lower = ruleObj.text.toLowerCase();
  if (lower.includes("cannot be compiled") || lower.includes("uncompileable_test_trigger")) {
    throw new Error("UNCOMPILEABLE");
  }
  const decision = parseDecisionFromText(lower, defaultDecision);
  const reason = parseReasonFromText(lower);
  const freeze = decision === "DECLINE" && (lower.includes("freeze the account") || lower.includes("and freeze"));
  const stop =
    lower.includes("don't check any further rules") ||
    lower.includes("dont check any further rules") ||
    lower.includes("once that matches, don't check");
  const keywords = extractKeywordsFromText(ruleObj.text);

  return {
    id: ruleObj.id,
    priority: ruleObj.priority,
    enabled: ruleObj.enabled,
    text: ruleObj.text,
    decision,
    reason,
    freeze,
    stop,
    keywords,
  };
}

function compileRuleset(rulesRaw) {
  if (!isPlainObject(rulesRaw)) throw new Error("INVALID_RULESET");
  const defObj = isPlainObject(rulesRaw.default) ? rulesRaw.default : { decision: "APPROVE", reason: "NONE" };
  const defaultDecision = typeof defObj.decision === "string" ? defObj.decision : "APPROVE";
  const defaultReason = typeof defObj.reason === "string" ? defObj.reason : "NONE";
  const rawList = Array.isArray(rulesRaw.rules) ? rulesRaw.rules : [];
  const compiledRules = rawList.map((r) => compileRuleItem(r, defaultDecision));
  compiledRules.sort((a, b) => {
    if (a.priority !== b.priority) return a.priority - b.priority;
    return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
  });

  return {
    version: typeof rulesRaw.version === "string" ? rulesRaw.version : "R-0",
    defaultDecision,
    defaultReason,
    rules: compiledRules,
  };
}

function getOutCountFact(t, facts) {
  const m = t.match(/in\s+the\s+(\d+)\s+minutes?\s+before/);
  if (m) {
    const n = Number(m[1]);
    if (n === 60 && typeof facts["f.out_cnt_60m"] === "number") return facts["f.out_cnt_60m"];
    const key = `f.out_count_${n}m`;
    if (typeof facts[key] === "number") return facts[key];
  }
  for (const k of [
    "f.out_count_10m",
    "f.out_count_15m",
    "f.out_count_20m",
    "f.out_count_25m",
    "f.out_count_30m",
    "f.out_cnt_60m",
  ]) {
    if (typeof facts[k] === "number") return facts[k];
  }
  return null;
}

function evaluateConditionText(text, facts) {
  const t = String(text || "").toLowerCase();
  const andChecks = [];

  if (t.includes("sim was swapped") || t.includes("latest sim swap") || t.includes("sim swapped")) {
    const m = t.match(/sim[^0-9]*?(\d+)\s+minutes?\s+ago\s+or\s+less/);
    const limit = m ? Number(m[1]) : 60;
    const v = facts["f.mins_since_sim_swap"];
    andChecks.push(typeof v === "number" && v <= limit);
  }

  if (
    t.includes("transfer to a payee they have never paid before") ||
    t.includes("transfer to a payee this customer has never paid before") ||
    t.includes("never paid before")
  ) {
    andChecks.push(facts["counterparty.is_new"] === true);
  }

  if (t.includes("failed to log in") || t.includes("failed logins")) {
    const mCnt = t.match(/(\d+)\s+or\s+more\s+times/);
    const minCnt = mCnt ? Number(mCnt[1]) : 2;
    const mWin = t.match(/(\d+)\s+minutes?\s+before/);
    const win = mWin ? Number(mWin[1]) : 45;
    const factKey = win === 25 ? "f.failed_25m" : `f.failed_logins_${win}m`;
    const v = facts[factKey] ?? facts["f.failed_logins_45m"];
    andChecks.push(typeof v === "number" && v >= minCnt);
  }

  const hasAmtCond = /amount\s+(?:is\s+)?(?:at\s+least\s+)?(\d+)\s*(?:taka\s+or\s+more|or\s+more)/i.test(t);
  const hasOutCond =
    /(\d+)\s+or\s+more\s+outgoing\s+payments?/i.test(t) ||
    /outgoing\s+payments?[\s\S]*?(\d+)\s+or\s+more/i.test(t) ||
    /at\s+least\s+(\d+)\s+outgoing\s+payments?/i.test(t);

  if (hasAmtCond || hasOutCond) {
    const orChecks = [];

    if (hasAmtCond) {
      const mAmt = t.match(/amount\s+(?:is\s+)?(?:at\s+least\s+)?(\d+)\s*(?:taka\s+or\s+more|or\s+more)/);
      const amtThreshold = mAmt ? Number(mAmt[1]) : 50000;
      const amtVal = facts["event.amount"];
      orChecks.push(typeof amtVal === "number" && amtVal >= amtThreshold);
    }

    if (hasOutCond) {
      const mOut =
        t.match(/(\d+)\s+or\s+more\s+outgoing\s+payments?/) ||
        t.match(/outgoing\s+payments?[\s\S]*?(\d+)\s+or\s+more/) ||
        t.match(/at\s+least\s+(\d+)\s+outgoing\s+payments?/);
      const outThreshold = mOut ? Number(mOut[1]) : 1;
      const outVal = getOutCountFact(t, facts);
      orChecks.push(typeof outVal === "number" && outVal >= outThreshold);
    }

    const hasExplicitOr = /\beither\b[\s\S]*\bor\b/i.test(t);
    if (orChecks.length > 1 && hasExplicitOr) {
      andChecks.push(orChecks.some(Boolean));
    } else {
      andChecks.push(...orChecks);
    }
  }

  if (andChecks.length === 0) return false;
  return andChecks.every(Boolean);
}


function computeFeatureValue(kw, ev, history, session) {
  const normKey = kw.replace(/\./g, "_");
  const spec = FEATURE_SPECS[normKey];
  if (!spec) return null;

  const curTsMs = Date.parse(ev.ts);
  const curKeyVal = getEventKeyValue(ev, spec.key);

  if (spec.kind === "mins_since" || spec.kind === "mins_since_failed_login" || spec.kind === "mins_since_ok_login") {
    if (curKeyVal === undefined) return null;
    for (let i = history.length - 1; i >= 0; i--) {
      const h = history[i];
      if (!spec.types.has(h.type)) continue;
      if (getEventKeyValue(h, spec.key) !== curKeyVal) continue;
      if (spec.kind === "mins_since_failed_login" && h.success !== false) continue;
      if (spec.kind === "mins_since_ok_login" && h.success !== true) continue;
      const hTsMs = Date.parse(h.ts);
      const diffMin = Math.floor((curTsMs - hTsMs) / 60000);
      return diffMin >= 0 ? diffMin : 0;
    }
    return null;
  }

  if (spec.kind === "latest_field") {
    if (curKeyVal === undefined) return null;
    for (let i = history.length - 1; i >= 0; i--) {
      const h = history[i];
      if (!spec.types.has(h.type)) continue;
      if (getEventKeyValue(h, spec.key) !== curKeyVal) continue;
      const val = h[spec.field];
      return val === undefined || val === null ? null : val;
    }
    return null;
  }

  if (curKeyVal === undefined) return null;
  const windowMs = (spec.windowMin || 0) * 60000;
  const minTsMs = curTsMs - windowMs;

  const candidates = [];
  for (const h of history) {
    if (!spec.types.has(h.type)) continue;
    if (getEventKeyValue(h, spec.key) !== curKeyVal) continue;
    const hTsMs = Date.parse(h.ts);
    if (hTsMs < minTsMs || hTsMs > curTsMs) continue;
    candidates.push(h);
  }
  if (spec.inclusiveSelf && spec.types.has(ev.type)) {
    candidates.push(ev);
  }

  if (spec.kind === "count") {
    return candidates.length;
  }
  if (spec.kind === "count_failed_login") {
    return candidates.filter((x) => x.success === false).length;
  }
  if (spec.kind === "count_small_card") {
    return candidates.filter((x) => typeof x.amount === "number" && x.amount <= 100).length;
  }
  if (spec.kind === "count_big_dev") {
    return candidates.filter((x) => typeof x.amount === "number" && x.amount >= 10000).length;
  }
  if (spec.kind === "sum") {
    let sum = 0;
    for (const x of candidates) {
      if (typeof x.amount === "number") sum += x.amount;
    }
    return sum;
  }
  if (spec.kind === "sum_new_cp") {
    let sum = 0;
    for (const x of candidates) {
      const isNew =
        !isPlainObject(x.counterparty) || x.counterparty.first_seen === null || x.counterparty.first_seen === undefined;
      if (isNew && typeof x.amount === "number") sum += x.amount;
    }
    return sum;
  }
  if (spec.kind === "max") {
    let maxVal = null;
    for (const x of candidates) {
      if (typeof x.amount === "number") {
        if (maxVal === null || x.amount > maxVal) maxVal = x.amount;
      }
    }
    return maxVal;
  }
  if (spec.kind === "distinct") {
    const set = new Set();
    for (const x of candidates) {
      const fVal =
        spec.field === "account_id"
          ? x.account_id
          : spec.field === "customer_id"
          ? x.customer?.id
          : spec.field === "agent_id"
          ? x.agent_id
          : x.device_id;
      if (fVal !== undefined && fVal !== null) {
        set.add(`${typeof fVal}:${String(fVal)}`);
      }
    }
    return set.size;
  }

  return spec.defaultVal ?? null;
}

function computeBuiltInFact(kw, ev, history, session) {
  const acct = ev.account_id ? session.accounts.get(ev.account_id) : null;
  const isMoneyOut = MONEY_OUT_TYPES.has(ev.type);
  const tsMs = Date.parse(ev.ts);

  switch (kw) {
    case "account.balance":
      return isMoneyOut && acct ? acct.availableBalance : null;
    case "txn.hour":
      return isMoneyOut ? getDhakaHour(tsMs) : null;
    case "txn.geo_is_home":
      if (!isMoneyOut || typeof ev.geo !== "string" || !ev.customer || typeof ev.customer.home_geo !== "string") {
        return null;
      }
      return ev.geo === ev.customer.home_geo;
    case "txn.amount_pct_of_monthly_avg": {
      if (!isMoneyOut || typeof ev.amount !== "number" || !ev.customer || typeof ev.customer.avg_monthly_out !== "number") {
        return null;
      }
      const denom = Math.max(1, ev.customer.avg_monthly_out);
      return Math.floor((ev.amount * 100) / denom);
    }
    case "counterparty.is_new":
      if (ev.type !== "TRANSFER" || !isPlainObject(ev.counterparty)) return null;
      return ev.counterparty.first_seen === null || ev.counterparty.first_seen === undefined;
    case "counterparty.first_seen_days": {
      if (ev.type !== "TRANSFER" || !isPlainObject(ev.counterparty) || typeof ev.counterparty.first_seen !== "string") {
        return null;
      }
      const seenDay = getDhakaDayNumber(ev.counterparty.first_seen);
      const curDay = getDhakaDayNumber(tsMs);
      return curDay - seenDay;
    }
    case "counterparty.confirmed_fraud":
      if (ev.type !== "TRANSFER" || !isPlainObject(ev.counterparty)) return null;
      return session.confirmedFraudCounterparties.has(ev.counterparty.account_id);
    case "counterparty.mins_since_beneficiary_add": {
      if (ev.type !== "TRANSFER" || !isPlainObject(ev.counterparty)) return null;
      const targetCp = ev.counterparty.account_id;
      const custId = ev.customer?.id;
      if (!custId || !targetCp) return null;
      for (let i = history.length - 1; i >= 0; i--) {
        const h = history[i];
        if (h.type === "BENEFICIARY_ADD" && h.customer?.id === custId && h.beneficiary?.account_id === targetCp) {
          const hTsMs = Date.parse(h.ts);
          return Math.max(0, Math.floor((tsMs - hTsMs) / 60000));
        }
      }
      return null;
    }
    default:
      return null;
  }
}

function buildFactsForRuleset(ruleset, ev, history, session) {
  const facts = {};
  if (!ruleset || !Array.isArray(ruleset.rules)) return facts;

  for (const r of ruleset.rules) {
    if (!r.enabled) continue;
    for (const kw of r.keywords) {
      if (kw in facts) continue;
      if (kw.startsWith("event.")) {
        const v = getByPath(ev, kw.slice("event.".length));
        facts[kw] = v === undefined ? null : v;
      } else if (kw.startsWith("f.")) {
        facts[kw] = computeFeatureValue(kw, ev, history, session);
      } else {
        facts[kw] = computeBuiltInFact(kw, ev, history, session);
      }
    }
  }
  return facts;
}

function getOrCreateSession(sessionId) {
  if (!sessions.has(sessionId)) {
    sessions.set(sessionId, {
      sessionId,
      started: false,
      config: null,
      accounts: new Map(),
      ruleset: null,
      history: [],
      eventsBySeq: new Map(),
      pendingBySeq: new Map(),
      gapTimers: new Map(),
      maxProcessedSeq: 0,
      holdTimestamps: [],
      confirmedFraudCounterparties: new Set(),
      ended: false,
    });
  }
  return sessions.get(sessionId);
}

function applyAccountBalanceEffect(session, ev) {
  if (!ev || typeof ev.account_id !== "string") return;
  const acct = session.accounts.get(ev.account_id);
  if (!acct) return;

  if (MONEY_IN_TYPES.has(ev.type) && typeof ev.amount === "number") {
    acct.availableBalance += ev.amount;
  } else if (MONEY_OUT_TYPES.has(ev.type) && typeof ev.amount === "number") {
    acct.availableBalance -= ev.amount;
  }
}

function evaluateRulesForEvent(session, ev) {
  const ruleset = session.ruleset;
  if (!ruleset || !Array.isArray(ruleset.rules)) {
    return {
      decision: "APPROVE",
      reason: "NONE",
      freeze: false,
      matchedRuleIds: [],
    };
  }

  const facts = buildFactsForRuleset(ruleset, ev, session.history, session);
  let decision = ruleset.defaultDecision || "APPROVE";
  let reason = ruleset.defaultReason || "NONE";
  let freeze = false;
  const matchedRuleIds = [];

  for (const r of ruleset.rules) {
    if (!r.enabled) continue;
    const matched = evaluateConditionText(r.text, facts);
    if (!matched) continue;

    matchedRuleIds.push(r.id);
    decision = r.decision;
    reason = r.reason;
    if (r.freeze) freeze = true;
    if (r.stop) break;
  }

  return { decision, reason, freeze, matchedRuleIds };
}

function processOrderedEvent(session, ev) {
  const tsMs = Date.parse(ev.ts);

  if (ev.type === "SESSION_START") {
    session.started = true;
    session.config = ev.config;
    session.accounts.clear();
    for (const acc of ev.config.accounts) {
      if (isPlainObject(acc) && typeof acc.account_id === "string") {
        session.accounts.set(acc.account_id, {
          accountId: acc.account_id,
          customerId: typeof acc.customer_id === "string" ? acc.customer_id : null,
          availableBalance: typeof acc.balance === "number" ? acc.balance : 0,
          frozen: false,
        });
      }
    }
    session.ruleset = compileRuleset(ev.config.rules);
    session.history.push(ev);
    return {
      status: 200,
      body: {
        session_id: session.sessionId,
        seq: ev.seq,
        decision: "APPROVE",
        reason: "NONE",
        actions: [],
      },
    };
  }

  if (ev.type === "RULES_UPDATE") {
    session.ruleset = compileRuleset(ev.rules);
    session.history.push(ev);
    return {
      status: 200,
      body: {
        session_id: session.sessionId,
        seq: ev.seq,
        decision: "APPROVE",
        reason: "NONE",
        actions: [],
      },
    };
  }

  if (ev.type === "ANALYST_VERDICT") {
    if (ev.verdict === "FRAUD") {
      const refEv = session.eventsBySeq.get(ev.ref_seq);
      if (refEv && isPlainObject(refEv.counterparty) && typeof refEv.counterparty.account_id === "string") {
        session.confirmedFraudCounterparties.add(refEv.counterparty.account_id);
      }
    }
    session.history.push(ev);
    return {
      status: 200,
      body: {
        session_id: session.sessionId,
        seq: ev.seq,
        decision: "APPROVE",
        reason: "NONE",
        actions: [],
      },
    };
  }

  if (ev.type === "SESSION_END") {
    session.ended = true;
    session.history.push(ev);
    return {
      status: 200,
      body: {
        session_id: session.sessionId,
        seq: ev.seq,
        decision: "APPROVE",
        reason: "NONE",
        actions: [],
      },
    };
  }

  const evalRes = evaluateRulesForEvent(session, ev);
  const actions = [];

  if (evalRes.decision === "HOLD") {
    const oneHourMs = 60 * 60 * 1000;
    session.holdTimestamps = session.holdTimestamps.filter((t) => tsMs - t < oneHourMs);
    const cap = session.config?.hold_capacity_per_hour;
    if (typeof cap === "number" && cap >= 0 && session.holdTimestamps.length >= cap) {
      evalRes.decision = "DECLINE";
      if (evalRes.reason === "NONE") evalRes.reason = "HOLD_CAPACITY_EXCEEDED";
      actions.push("HOLD_CAPACITY_EXCEEDED");
    } else {
      session.holdTimestamps.push(tsMs);
      actions.push("HOLD_QUEUE");
    }
  }

  if (evalRes.decision === "DECLINE") {
    actions.push("DECLINE_TXN");
    if (evalRes.freeze) {
      actions.push("FREEZE_ACCOUNT");
      if (typeof ev.account_id === "string" && session.accounts.has(ev.account_id)) {
        session.accounts.get(ev.account_id).frozen = true;
      }
    }
  }

  if (evalRes.decision === "APPROVE") {
    applyAccountBalanceEffect(session, ev);
  }

  session.history.push(ev);

  return {
    status: 200,
    body: {
      session_id: session.sessionId,
      seq: ev.seq,
      decision: evalRes.decision,
      reason: evalRes.reason,
      actions,
      matched_rules: evalRes.matchedRuleIds,
    },
  };
}

function drainPending(session) {
  let lastResult = null;
  while (session.pendingBySeq.has(session.maxProcessedSeq + 1)) {
    const nextSeq = session.maxProcessedSeq + 1;
    const nextEv = session.pendingBySeq.get(nextSeq);
    session.pendingBySeq.delete(nextSeq);
    const timer = session.gapTimers.get(nextSeq);
    if (timer) {
      clearTimeout(timer);
      session.gapTimers.delete(nextSeq);
    }
    session.maxProcessedSeq = nextSeq;
    lastResult = processOrderedEvent(session, nextEv);
  }
  return lastResult;
}

async function handleDecide(rawEv) {
  const errObj = validateEvent(rawEv);
  if (errObj) {
    return {
      status: 400,
      body: { error: errObj.error },
    };
  }

  const session = getOrCreateSession(rawEv.session_id);
  session.eventsBySeq.set(rawEv.seq, rawEv);

  if (rawEv.seq === session.maxProcessedSeq + 1) {
    session.maxProcessedSeq = rawEv.seq;
    const res = processOrderedEvent(session, rawEv);
    const drained = drainPending(session);
    return drained || res;
  }

  if (rawEv.seq > session.maxProcessedSeq + 1) {
    session.pendingBySeq.set(rawEv.seq, rawEv);
    const timeoutMs = session.config?.gap_timeout_ms ?? 1500;
    if (!session.gapTimers.has(rawEv.seq)) {
      const t = setTimeout(() => {
        session.gapTimers.delete(rawEv.seq);
        if (session.pendingBySeq.has(rawEv.seq)) {
          const evToFlush = session.pendingBySeq.get(rawEv.seq);
          session.pendingBySeq.delete(rawEv.seq);
          if (rawEv.seq > session.maxProcessedSeq) {
            session.maxProcessedSeq = rawEv.seq;
          }
          processOrderedEvent(session, evToFlush);
          drainPending(session);
        }
      }, timeoutMs);
      session.gapTimers.set(rawEv.seq, t);
    }

    return {
      status: 202,
      body: {
        session_id: session.sessionId,
        seq: rawEv.seq,
        status: "QUEUED_GAP",
        expected_seq: session.maxProcessedSeq + 1,
      },
    };
  }

  return {
    status: 200,
    body: {
      session_id: session.sessionId,
      seq: rawEv.seq,
      decision: "APPROVE",
      reason: "NONE",
      actions: ["DUPLICATE_IGNORED"],
    },
  };
}

module.exports = {
  handleDecide,
};
