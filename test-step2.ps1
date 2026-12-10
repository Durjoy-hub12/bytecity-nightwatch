$base = "http://localhost:3000"
$sid = "S-017"

$cust = @{
  id = "CUST-3"
  segment = "SALARIED"
  age_band = "26-35"
  account_age_days = 365
  last_active_days = 1
  avg_monthly_out = 25000
  home_geo = "Dhaka"
}

$ruleHold = "If the customer has failed to log in 2 or more times in the 45 minutes before this event, and their SIM was swapped 60 minutes ago or less, hold it for the analysts as an account takeover, and keep checking the rest."

function Send-Decide($obj) {
  $json = $obj | ConvertTo-Json -Depth 10
  return Invoke-RestMethod -Uri "$base/decide" -Method Post -ContentType "application/json" -Body $json
}

$p1 = @{
  session_id = $sid; seq = 1; type = "SESSION_START"
  ts = "2026-12-10T23:00:00+06:00"; received_at = "2026-12-10T23:00:00+06:00"
  config = @{
    night_start = "2026-12-10T23:00:00+06:00"; night_end = "2026-12-11T05:00:00+06:00"
    hold_capacity_per_hour = 1; gap_timeout_ms = 1500
    accounts = @(@{ account_id = "ACC-103"; customer_id = "CUST-3"; balance = 20000 })
    rules = @{
      version = "R-1"
      default = @{ decision = "APPROVE"; reason = "NONE" }
      rules = @(
        @{ id = "R-ATO-03"; priority = 20; enabled = $true; text = $ruleHold }
      )
    }
  }
}

$p2 = @{
  session_id = $sid; seq = 2; type = "TRANSFER"
  ts = "2026-12-10T23:02:00+06:00"; received_at = "2026-12-10T23:02:00+06:00"
  account_id = "ACC-103"; amount = 12000; rail = "NPSB"; device_id = "DEV-3"; geo = "Dhaka"; memo = "ok"
  counterparty = @{ account_id = "EXT-800"; bank = "CITY"; name = "Payee1"; first_seen = "2026-01-01" }
  customer = $cust
}

$p3 = @{
  session_id = $sid; seq = 3; type = "TRANSFER"
  ts = "2026-12-10T23:03:00+06:00"; received_at = "2026-12-10T23:03:00+06:00"
  account_id = "ACC-103"; amount = 15000; rail = "NPSB"; device_id = "DEV-3"; geo = "Dhaka"; memo = "too-much"
  counterparty = @{ account_id = "EXT-800"; bank = "CITY"; name = "Payee1"; first_seen = "2026-01-01" }
  customer = $cust
}

$p4 = @{ session_id = $sid; seq = 4; type = "LOGIN"; ts = "2026-12-10T23:04:00+06:00"; received_at = "2026-12-10T23:04:00+06:00"; device_id = "DEV-3"; geo = "Dhaka"; success = $false; customer = $cust }
$p5 = @{ session_id = $sid; seq = 5; type = "LOGIN"; ts = "2026-12-10T23:05:00+06:00"; received_at = "2026-12-10T23:05:00+06:00"; device_id = "DEV-3"; geo = "Dhaka"; success = $false; customer = $cust }
$p6 = @{ session_id = $sid; seq = 6; type = "SIM_SWAP"; ts = "2026-12-10T23:06:00+06:00"; received_at = "2026-12-10T23:06:00+06:00"; customer = $cust }

$p7 = @{
  session_id = $sid; seq = 7; type = "TRANSFER"
  ts = "2026-12-10T23:07:00+06:00"; received_at = "2026-12-10T23:07:00+06:00"
  account_id = "ACC-103"; amount = 3000; rail = "NPSB"; device_id = "DEV-3"; geo = "Dhaka"; memo = "hold1"
  counterparty = @{ account_id = "EXT-801"; bank = "CITY"; name = "Payee2"; first_seen = $null }
  customer = $cust
}

$p8 = @{
  session_id = $sid; seq = 8; type = "TRANSFER"
  ts = "2026-12-10T23:08:00+06:00"; received_at = "2026-12-10T23:08:00+06:00"
  account_id = "ACC-103"; amount = 2000; rail = "NPSB"; device_id = "DEV-3"; geo = "Dhaka"; memo = "cap-full"
  counterparty = @{ account_id = "EXT-802"; bank = "CITY"; name = "Payee3"; first_seen = $null }
  customer = $cust
}

$p9 = @{
  session_id = $sid; seq = 9; type = "ANALYST_VERDICT"
  ts = "2026-12-10T23:09:00+06:00"; received_at = "2026-12-10T23:09:00+06:00"
  ref_seq = 7; verdict = "FRAUD"
}

"=== SEQ 2 (APPROVE -> 8000) ==="; (Send-Decide $p1) | Out-Null; (Send-Decide $p2) | ConvertTo-Json -Depth 10
"=== SEQ 3 (INSUFFICIENT_FUNDS) ==="; (Send-Decide $p3) | ConvertTo-Json -Depth 10
"=== SEQ 4,5,6 ==="; (Send-Decide $p4) | Out-Null; (Send-Decide $p5) | Out-Null; (Send-Decide $p6) | ConvertTo-Json -Depth 10
"=== SEQ 7 (HOLD -> 5000) ==="; (Send-Decide $p7) | ConvertTo-Json -Depth 10
"=== SEQ 8 (HOLD_CAPACITY_EXCEEDED -> 3000) ==="; (Send-Decide $p8) | ConvertTo-Json -Depth 10
"=== SEQ 9 (VERDICT FRAUD -> ACK) ==="; (Send-Decide $p9) | ConvertTo-Json -Depth 10
