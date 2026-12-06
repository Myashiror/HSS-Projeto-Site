# Salva automaticamente o projeto no GitHub (commit + push para origin/main).
# Chamado pelo hook "Stop" do Claude Code (.claude/settings.local.json) ao fim de cada resposta.
# Se nada mudou, não faz nada.

$ErrorActionPreference = 'Continue'
$env:Path = "C:\Program Files\Git\cmd;" + $env:Path
Set-Location (Split-Path $PSScriptRoot -Parent)

function Write-Aviso($texto) {
  @{ systemMessage = $texto } | ConvertTo-Json -Compress
}

$mudancas = git status --porcelain
if (-not $mudancas) { exit 0 }

$arquivos = ($mudancas | ForEach-Object { $_.Substring(3).Trim('"') } | Select-Object -First 5) -join ', '
$total = @($mudancas).Count
if ($total -gt 5) { $arquivos += " (+$($total - 5))" }
$mensagem = "Atualiza $arquivos - $(Get-Date -Format 'yyyy-MM-dd HH:mm')"

git add -A | Out-Null
git commit -q -m $mensagem | Out-Null
if ($LASTEXITCODE -ne 0) { Write-Aviso "GitHub: falha ao criar o commit."; exit 0 }

$saida = git push -q origin main 2>&1
if ($LASTEXITCODE -ne 0) {
  Write-Aviso "GitHub: commit salvo localmente, mas o envio falhou: $($saida | Out-String)"
} else {
  Write-Aviso "GitHub: alterações enviadas ($arquivos)."
}
exit 0
