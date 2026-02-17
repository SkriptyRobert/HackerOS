$brainDir = "C:\Users\Administrator\.gemini\antigravity\brain\d58e2a2e-aa0b-44e8-bcda-28dd6f1f0699"
$assetsDir = "c:\Users\Administrator\Documents\Phaser\TEST\assets"

if (!(Test-Path $assetsDir)) { New-Item -ItemType Directory -Path $assetsDir }

# Move main backgrounds with specific names
Copy-Item "$brainDir\bg_desktop_1771257846567.png" "$assetsDir\bg_desktop.png" -Force
Copy-Item "$brainDir\bg_terminal_1771257375172.png" "$assetsDir\bg_terminal.png" -Force
Copy-Item "$brainDir\bg_mission_1771257605497.png" "$assetsDir\bg_mission.png" -Force

# Copy all images to allow user to peek/manual fix icons
Get-ChildItem -Path $brainDir -Include *.png, *.webp -Recurse | Copy-Item -Destination $assetsDir -Force

Write-Host "Assets moved successfully."
