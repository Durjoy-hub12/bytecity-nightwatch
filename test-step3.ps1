$base = "http://localhost:3000"
$sid = "S-018"

$custA = @{
  id = "CUST-A"; segment = "SALARIED"; age_band = "26-35"
  account_age_days = 400; last_active_days = 1; avg_monthly_out = 30000; home_geo = "Dhaka"
}

$custB = @{
  id = "CUST-B"; segment = "SALARIED"; age_band = "26-35"
  account_age_days = 400; last_active_days = 1; avg_monthly_out = 20000; home_geo = "Dhaka"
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
    hold_capacity_per_hour = 2; gap_timeout_ms = 1500
    accounts = @(
      @{ account_id = "ACC-104"; customer_id = "CUST-A"; balance = 50000 },
      @{ account_id = "ACC-105"; customer_id = "CUST-B"; balance = 10000 }
    )
    rules = @{
      version = "R-1"; default = @{ decision = "APPROVE"; reason = "NONE" }
      rules = @(@{ id = "R-ATO-03"; priority = 20; enabled = $true; text = $ruleHold })
    }
  }
}

$p2 = @{
  session_id = $sid; seq = 2; type = "TRANSFER"
  ts = "2026-12-10T23:02:00+06:00"; received_at = "2026-12-10T23:02:00+06:00"
  account_id = "ACC-104"; amount = 10000; rail = "INTERNAL"; device_id = "DEV-A"; geo = "Dhaka"; memo = "internal-tx"
  counterparty = @{ account_id = "ACC-105"; bank = "SELF"; name = "CustB"; first_seen = "2025-01-01" }
  customer = $custA
}

$p3 = @{
  session_id = $sid; seq = 3; type = "TRANSFER"
  ts = "2026-12-10T23:03:00+06:00"; received_at = "2026-12-10T23:03:00+06:00"
  account_id = "ACC-105"; amount = 25000; rail = "NPSB"; device_id = "DEV-B"; geo = "Dhaka"; memo = "check-20k-cap"
  counterparty = @{ account_id = "EXT-900"; bank = "EBL"; name = "Ext"; first_seen = "2025-01-01" }
  customer = $custB
}

$p4 = @{ session_id = $sid; seq = 4; type = "LOGIN"; ts = "2026-12-10T23:04:00+06:00"; received_at = "2026-12-10T23:04:00+06:00"; device_id = "DEV-A"; geo = "Dhaka"; success = $false; customer = $custA }
$p5 = @{ session_id = $sid; seq = 5; type = "LOGIN"; ts = "2026-12-10T23:05:00+06:00"; received_at = "2026-12-10T23:05:00+06:00"; device_id = "DEV-A"; geo = "Dhaka"; success = $false; customer = $custA }
$p6 = @{ session_id = $sid; seq = 6; type = "SIM_SWAP"; ts = "2026-12-10T23:06:00+06:00"; received_at = "2026-12-10T23:06:00+06:00"; customer = $custA }

$p7 = @{
  session_id = $sid; seq = 7; type = "TRANSFER"
  ts = "2026-12-10T23:07:00+06:00"; received_at = "2026-12-10T23:07:00+06:00"
  account_id = "ACC-104"; amount = 4000; rail = "NPSB"; device_id = "DEV-A"; geo = "Dhaka"; memo = "hold-release"
  counterparty = @{ account_id = "EXT-901"; bank = "EBL"; name = "Ext2"; first_seen = $null }
  customer = $custA
}

$p8 = @{
  session_id = $sid; seq = 8; type = "ANALYST_VERDICT"
  ts = "2026-12-10T23:08:00+06:00"; received_at = "2026-12-10T23:08:00+06:00"
  ref_seq = 7; verdict = "FRAUD"
}

$p9 = @{
  session_id = $sid; seq = 9; type = "TRANSFER"
  ts = "2026-12-10T23:09:00+06:00"; received_at = "2026-12-10T23:09:00+06:00"
  account_id = "ACC-104"; amount = 37000; rail = "NPSB"; device_id = "DEV-A"; geo = "Dhaka"; memo = "verify-refund"
  counterparty = @{ account_id = "EXT-900"; bank = "EBL"; name = "Ext"; first_seen = "2025-01-01" }
  customer = $custA
}

"=== SEQ 2 (INTERNAL ACC-104 -> 40000) ==="; (Send-Decide $p1) | Out-Null; (Send-Decide $p2) | ConvertTo-Json -Depth 10
"=== SEQ 3 (ACC-105 HAS 20000, SO 25000 FAILS) ==="; (Send-Decide $p3) | ConvertTo-Json -Depth 10
"=== SEQ 4,5,6 ==="; (Send-Decide $p4) | Out-Null; (Send-Decide $p5) | Out-Null; (Send-Decide $p6) | ConvertTo-Json -Depth 10
"=== SEQ 7 (HOLD 4000 -> 36000) ==="; (Send-Decide $p7) | ConvertTo-Json -Depth 10
"=== SEQ 8 (VERDICT FRAUD -> REFUND 4000) ==="; (Send-Decide $p8) | ConvertTo-Json -Depth 10
"=== SEQ 9 (TRANSFER 37000 -> EXPECT 3000) ==="; (Send-Decide $p9) | ConvertTo-Json -Depth 10
