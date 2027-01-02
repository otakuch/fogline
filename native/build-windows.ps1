# Reproducible recipe; run on Windows with Godot 4.8 export templates and Node 24.
$ErrorActionPreference = 'Stop'
if ($env:OS -ne 'Windows_NT') { throw 'Exécuter sur Windows.' }
$root = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$godot = if ($env:GODOT_BIN) { $env:GODOT_BIN } else { (Get-Command godot.exe -ErrorAction Stop).Source }
$node = (Get-Command node.exe -ErrorAction Stop).Source
$version = & $node --version
if ($version -notmatch '^v24\.') { throw 'Node 24 requis.' }
$gv = & $godot --version
if ($gv -notmatch '^4\.8\.') { throw 'Godot 4.8 requis.' }
$stage = Join-Path $root 'dist/FOGLINE-v0.31.0-Windows'
if (Test-Path $stage) { throw "Dossier de sortie déjà présent : $stage. Déplacer l’ancien build avant de recommencer." }
New-Item -ItemType Directory -Path "$stage/build","$stage/native/bridge","$stage/runtime" | Out-Null
& $godot --headless --path "$root/native/godot" --editor --quit
if ($LASTEXITCODE -ne 0) { throw 'Import Godot échoué.' }
& $godot --headless --path "$root/native/godot" --export-release "FOGLINE Windows Desktop" "$stage/build/FOGLINE.exe"
if ($LASTEXITCODE -ne 0 -or !(Test-Path "$stage/build/FOGLINE.exe")) { throw 'Export Windows échoué. Installer les templates Godot correspondants.' }
$files = 'engine','headless-harness','server','native-damage','native-navigation','native-spectrum','native-silent-waters','native-air-command','native-air-superiority','native-environment','native-joint','native-opening'
foreach ($f in $files) { Copy-Item "$root/native/bridge/$f.cjs" "$stage/native/bridge/" }
Copy-Item "$root/native/alpha2" "$stage/native/alpha2" -Recurse
Copy-Item "$root/native/launch-candidate.cjs" "$stage/native/"
Copy-Item $node "$stage/runtime/node.exe"
$nodeLicence = if ($env:NODE_LICENSE) { $env:NODE_LICENSE } else { Join-Path (Split-Path $node) 'LICENSE' }
if (!(Test-Path $nodeLicence)) { throw 'Licence Node introuvable. Indiquer NODE_LICENSE vers la licence fournie avec la distribution Node.' }
Copy-Item $nodeLicence "$stage/runtime/NODE-LICENSE.txt"
Copy-Item "$root/README.md" "$stage/"
Copy-Item "$root/native/docs/QA-0262.md" "$stage/"
@'
@echo off
cd /d "%~dp0"
runtime\node.exe native\launch-candidate.cjs jointreliefplus FR 101
'@ | Set-Content -Encoding ascii "$stage/FOGLINE.cmd"
# Validate the actual executable and local bridge before declaring a Windows distribution.
& "$stage/runtime/node.exe" "$stage/native/launch-candidate.cjs" jointreliefplus FR 101 --test
if ($LASTEXITCODE -ne 0) { throw 'Smoke test Windows échoué.' }
Compress-Archive -Path "$stage/*" -DestinationPath "$stage.zip"
Write-Output "Build Windows : $stage.zip"
