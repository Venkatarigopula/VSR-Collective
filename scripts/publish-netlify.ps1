$ErrorActionPreference = 'Stop'
$root = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$cli = Join-Path $root '.runtime\netlify\node_modules\.bin\netlify.cmd'
$state = Join-Path $root '.netlify\state.json'
if (!(Test-Path $cli)) { $cli = (Get-Command netlify.cmd).Source }
if ((Get-Content -Raw $state | ConvertFrom-Json).siteId -ne '3b00d92e-705e-4b0f-b874-fa8e7a25b6ec') { throw 'Check Netlify link for vsrcollective.' }
$stage = Join-Path $root ('.runtime\release-' + [guid]::NewGuid().ToString('N'))
Push-Location $root
try {
  New-Item -ItemType Directory -Path "$stage\.netlify" -Force | Out-Null
  Copy-Item -LiteralPath app,components,public,lib,tsconfig.json,package.json,package-lock.json,next.config.mjs,postcss.config.mjs,netlify.toml -Destination $stage -Recurse
  Copy-Item -LiteralPath $state -Destination "$stage\.netlify"
  Set-Location $stage
  $env:Path = "$root\.runtime;$env:Path"
  $env:SITE_URL = 'https://vsrcollective.netlify.app'
  $env:SUPABASE_URL = 'https://njnoexzpkkqcdzdnmsrc.supabase.co'
  $env:PREVIEW_CATALOG = 'false'
  npm.cmd ci --prefer-offline --no-audit --no-fund
  if ($LASTEXITCODE) { throw 'Dependency installation failed.' }
  git init -q
  & $cli build --context production
  if ($LASTEXITCODE) { throw 'Netlify build failed.' }
  Copy-Item -LiteralPath .netlify/netlify.toml -Destination netlify.toml -Force
  python "$root\scripts\package-netlify.py"
  if ($LASTEXITCODE) { throw 'Function packaging failed.' }
  & $cli deploy --prod --no-build --dir .netlify/static --functions .netlify/functions
  if ($LASTEXITCODE) { throw 'Netlify deploy failed.' }
} finally {
  Pop-Location
}
