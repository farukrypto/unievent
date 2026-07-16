$projectRoot = $PSScriptRoot

Get-CimInstance Win32_Process |
  Where-Object { $_.Name -eq 'node.exe' -and $_.CommandLine -match 'unievent/server|unievent/client' } |
  ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }

Push-Location $projectRoot
try {
  .\node_modules\.bin\concurrently.cmd -k "npm run dev --prefix unievent/server" "npm run dev --prefix unievent/client"
}
finally {
  Pop-Location
}
