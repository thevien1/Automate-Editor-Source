# Source PNGs are authoritative. Regenerate formats without redrawing the brand.
Push-Location (Split-Path -Parent $PSScriptRoot)
try {
  & "$PWD\node_modules\.bin\electron.cmd" "$PWD\scripts\generate-branding.cjs"
  if ($LASTEXITCODE -ne 0) { throw 'Icon conversion failed' }
} finally { Pop-Location }
