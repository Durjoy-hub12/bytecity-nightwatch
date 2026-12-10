$base = "http://localhost:3000"
$sid = "S-016"

$cust = @{
  id = "CUST-2"
  segment = "SALARIED"
  age_band = "26-35"
  account_age_days = 300
  last_active_days = 1
  avg_monthly_out = 20000
  home_geo = "Dhaka"
}

$ruleAto02 = "If the customer's SIM was swapped 60 minutes ago or less, and it's a transfer to a payee they have never paid before, and on top of both of those either the amount is 50000 Taka or more or the account has already sent 1 or more outgoing payments (transfers, MFS cash-outs, card payments or bill payments) in the 10 minutes before this one, then decline it as an account takeover, freeze the account, and don't check any further rules."

function Send-Decide($obj) {
  $json = $obj | ConvertTo-Json -Depth 10
  return Invoke-RestMethod -Uri "$base/decide" -Method Post -ContentType "application/json" -Body $json
}

$p1 = @{
  session_id = $sid; seq = 1; type = "SESSION_START"
  ts = "2026-12-10T23:00:00+06:00"; received_at = "2026-12-10T23:00:00+06:00"
  config = @{
    night_start = "2026-12-10T23:00:00+06:00"; night_end = "2026-12-11T05:00:00+06:00"
    hold_capacity_per_hour = 5; gap_timeout_ms = 1500
    accounts = @(@{ account_id = "ACC-102"; customer_id = "CUST-2"; balance = 90000 })
    rules = @{
      version = "R-1"
      default = @{ decision = "APPROVE"; reason = "NONE" }
      rules = @(
        @{ id = "R-ATO-02"; priority = 10; enabled = $true; text = $ruleAto02 }
      )
    }
  }
}

$p2 = @{
  session_id = $sid; seq = 2; type = "SIM_SWAP"
  ts = "2026-12-10T23:05:00+06:00"; received_at = "2026-12-10T23:05:00+06:00"
  customer = $cust
}

$p3 = @{
  session_id = $sid; seq = 3; type = "TRANSFER"
  ts = "2026-12-10T23:10:00+06:00"; received_at = "2026-12-10T23:10:00+06:00"
  account_id = "ACC-102"; amount = 55000; rail = "NPSB"; device_id = "DEV-22"; geo = "Dhaka"; memo = "big"
  counterparty = @{ account_id = "EXT-700"; bank = "EBL"; name = "NewPayee"; first_seen = $null }
  customer = $cust
}

$p4 = @{
  session_id = $sid; seq = 4; type = "TRANSFER"
  ts = "2026-12-10T23:12:00+06:00"; received_at = "2026-12-10T23:12:00+06:00"
  account_id = "ACC-102"; amount = 2000; rail = "NPSB"; device_id = "DEV-22"; geo = "Dhaka"; memo = "small"
  counterparty = @{ account_id = "EXT-700"; bank = "EBL"; name = "NewPayee"; first_seen = $null }
  customer = $cust
}

"=== SEQ 1 ==="; (Send-Decide $p1) | ConvertTo-Json -Depth 10
"=== SEQ 2 ==="; (Send-Decide $p2) | ConvertTo-Json -Depth 10
"=== SEQ 3 (EXPECT DECLINE + FREEZE) ==="; (Send-Decide $p3) | ConvertTo-Json -Depth 10
"=== SEQ 4 (EXPECT ACCOUNT_FROZEN) ==="; (Send-Decide $p4) | ConvertTo-Json -Depth 10
