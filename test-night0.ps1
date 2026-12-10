$base = "http://localhost:3000"
$sid = "S-015"
Invoke-RestMethod -Uri "$base/health" -Method Get | ConvertTo-Json -Depth 5

$cust = @{
  id = "CUST-1"
  segment = "SALARIED"
  age_band = "26-35"
  account_age_days = 400
  last_active_days = 1
  avg_monthly_out = 25000
  home_geo = "Dhaka"
}

$rule1 = "If the customer's SIM was swapped 60 minutes ago or less, and it's a transfer to a payee they have never paid before, and on top of both of those either the amount is 50000 Taka or more or the account has already sent 1 or more outgoing payments (transfers, MFS cash-outs, card payments or bill payments) in the 10 minutes before this one, then decline it as an account takeover, freeze the account, and don't check any further rules."

$rule2 = "Decline it as an account takeover and freeze the account when three things come together: the customer's latest SIM swap was 60 minutes ago or less, it's a transfer to a payee this customer has never paid before, and either the amount is at least 50000 Taka or this account already made at least 1 outgoing payment (a transfer, MFS cash-out, card payment or bill payment) in the 10 minutes before this one. Once that matches, don't check any further rules."

$rule3 = "If the customer has failed to log in 2 or more times in the 45 minutes before this event, and their SIM was swapped 60 minutes ago or less, hold it for the analysts as an account takeover, and keep checking the rest."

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
    accounts = @(@{ account_id = "ACC-101"; customer_id = "CUST-1"; balance = 80000 })
    rules = @{ version = "R-1"; default = @{ decision = "APPROVE"; reason = "NONE" }; rules = @(@{ id = "R-ATO-02"; priority = 10; enabled = $true; text = $rule1 }) }
  }
}

$p2 = @{
  session_id = $sid; seq = 2; type = "SIM_SWAP"
  ts = "2026-12-10T23:05:00+06:00"; received_at = "2026-12-10T23:05:00+06:00"
  customer = $cust
}

$p4 = @{
  session_id = $sid; seq = 4; type = "LOGIN"
  ts = "2026-12-10T23:08:00+06:00"; received_at = "2026-12-10T23:08:00+06:00"
  device_id = "DEV-9"; geo = "Dhaka"; success = $false; customer = $cust
}

$p3 = @{
  session_id = $sid; seq = 3; type = "LOGIN"
  ts = "2026-12-10T23:07:00+06:00"; received_at = "2026-12-10T23:07:00+06:00"
  device_id = "DEV-9"; geo = "Dhaka"; success = $false; customer = $cust
}

$p5 = @{
  session_id = $sid; seq = 5; type = "RULES_UPDATE"
  ts = "2026-12-10T23:10:00+06:00"; received_at = "2026-12-10T23:10:00+06:00"
  rules = @{
    version = "R-2"; default = @{ decision = "APPROVE"; reason = "NONE" }
    rules = @(
      @{ id = "R-ATO-02"; priority = 10; enabled = $true; text = $rule2 },
      @{ id = "R-ATO-03"; priority = 20; enabled = $true; text = $rule3 }
    )
  }
}

$p6 = @{
  session_id = $sid; seq = 6; type = "TRANSFER"
  ts = "2026-12-10T23:20:00+06:00"; received_at = "2026-12-10T23:20:00+06:00"
  account_id = "ACC-101"; amount = 15000; rail = "NPSB"; device_id = "DEV-9"; geo = "Dhaka"; memo = "urgent"
  counterparty = @{ account_id = "EXT-500"; bank = "BRAC"; name = "Test"; first_seen = $null }
  customer = $cust
}

"=== SEQ 1 ==="; (Send-Decide $p1) | ConvertTo-Json -Depth 10
"=== SEQ 2 ==="; (Send-Decide $p2) | ConvertTo-Json -Depth 10

$job4 = Start-Job -ScriptBlock {
  param($uri, $body)
  Invoke-RestMethod -Uri $uri -Method Post -ContentType "application/json" -Body $body
} -ArgumentList "$base/decide", ($p4 | ConvertTo-Json -Depth 10)

Start-Sleep -Milliseconds 100
"=== SEQ 3 ==="; (Send-Decide $p3) | ConvertTo-Json -Depth 10

$res4 = Receive-Job -Job $job4 -Wait
Remove-Job -Job $job4
"=== SEQ 4 ==="; $res4 | ConvertTo-Json -Depth 10

"=== SEQ 5 ==="; (Send-Decide $p5) | ConvertTo-Json -Depth 10
"=== SEQ 6 ==="; (Send-Decide $p6) | ConvertTo-Json -Depth 10
