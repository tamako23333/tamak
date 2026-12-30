param([int]$Port=19217,[switch]$BuildOnly,[switch]$LocalInvite)
$ErrorActionPreference='Stop'
Set-Location $PSScriptRoot
$env:WRANGLER_SEND_METRICS='false'
$env:WRANGLER_LOG_PATH=Join-Path $PSScriptRoot '.local/logs'
$public=Join-Path $PSScriptRoot '.local/public'
& hugo -s consturct/code --minify --destination $public
if ($LASTEXITCODE -ne 0) { throw 'Hugo failed' }
if ($BuildOnly) {return}
function Invoke-TamakoWrangler {
  if ($env:TAMAKO_WRANGLER) { & $env:TAMAKO_WRANGLER @args }
  else { & npx.cmd --yes wrangler@4.172.1 @args }
  if ($LASTEXITCODE -ne 0) {throw 'Wrangler failed'}
}
Invoke-TamakoWrangler d1 execute tamako-local --local --config scripts/tamako/local.toml --persist-to .local/state --file scripts/tamako/schema.sql
if ($LocalInvite) {
  $bytes=New-Object byte[] 24
  $rng=[System.Security.Cryptography.RandomNumberGenerator]::Create()
  $rng.GetBytes($bytes)
  $rng.Dispose()
  $code=[BitConverter]::ToString($bytes).Replace('-','').ToLowerInvariant()
  $sha=[System.Security.Cryptography.SHA256]::Create()
  $hash=[BitConverter]::ToString($sha.ComputeHash([Text.Encoding]::UTF8.GetBytes($code))).Replace('-','').ToLowerInvariant()
  $sha.Dispose()
  $now=[DateTimeOffset]::UtcNow.ToUnixTimeMilliseconds()
  $sql="INSERT INTO tickets(digest,role,created,expiry,revoked) VALUES('$hash','member',$now,$($now+1800000),0)"
  Invoke-TamakoWrangler d1 execute tamako-local --local --config scripts/tamako/local.toml --persist-to .local/state --command $sql
  Write-Host "Local member invite (30 min, single use): $code"
}
Invoke-TamakoWrangler pages dev .local/public --compatibility-date 2026-05-15 --ip 127.0.0.1 --port $Port --d1 TAMAKO_DB=00000000-0000-0000-0000-000000000001 --persist-to .local/state
