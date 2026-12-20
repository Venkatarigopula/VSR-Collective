$ErrorActionPreference = 'Stop'
$project = 'https://njnoexzpkkqcdzdnmsrc.supabase.co'
$file = Join-Path $PSScriptRoot '..\.env.local'
$settings = [IO.File]::ReadAllText($file)
$public = [regex]::Match($settings, '(?m)^SUPABASE_PUBLISHABLE_KEY=(sb_publishable_[a-zA-Z0-9_-]+)\s*$').Groups[1].Value
if (!$public) { $public = Read-Host 'Paste the Supabase publishable key (sb_publishable_...)' }
$public = $public.Trim()
if ($public -notmatch '^sb_publishable_[a-zA-Z0-9_-]+$') { throw 'Expected the publishable key' }
$groups = Invoke-RestMethod -Uri "$project/rest/v1/categories?select=id" -Headers @{apikey=$public} -MaximumRedirection 0
if ($groups.Count -lt 9) {throw 'The expected catalogue is missing.'}
$values = @{SUPABASE_URL=$project; SUPABASE_PUBLISHABLE_KEY=$public; PREVIEW_CATALOG='false'}
Write-Host 'Storefront connected. Enter the server-only secret to enable admin sign-in, or press Enter to skip.'
$secure = Read-Host 'Secret key (sb_secret_...)' -AsSecureString
if ($secure.Length -gt 0) {
  $secret = [Net.NetworkCredential]::new('', $secure).Password.Trim()
  if ($secret -notmatch '^sb_secret_[a-zA-Z0-9_-]+$') { throw 'Expected a Supabase secret key' }
  $bucket = Invoke-RestMethod -Uri "$project/storage/v1/bucket/catalog" -Headers @{apikey=$secret} -MaximumRedirection 0
  if ($bucket.id -ne 'catalog') {throw 'Storage bucket check failed.'}
  $values.SUPABASE_SERVICE_ROLE_KEY = $secret
}
foreach ($entry in $values.GetEnumerator()) {
  $settings = $settings -replace "(?m)^$($entry.Key)=.*$",''
  $settings = $settings.TrimEnd() + [Environment]::NewLine + $entry.Key + '=' + $entry.Value
}
[IO.File]::WriteAllText($file, $settings + [Environment]::NewLine, [Text.UTF8Encoding]::new($false))
Write-Host 'Verified and saved to .env.local. Restart Next.js if the server has not reloaded.'
