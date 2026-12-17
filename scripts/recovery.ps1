param([Parameter(Mandatory)][ValidateSet('backup','unpack')][string]$Action)
& node (Join-Path $PSScriptRoot 'recovery.mjs') $Action
exit $LASTEXITCODE
