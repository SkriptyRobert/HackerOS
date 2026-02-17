import base64
import os

# Base64 for a 1x1 green PNG pixel
GREEN_PIXEL_B64 = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=="

assets_dir = r"C:\Users\Administrator\Documents\Phaser\TEST\assets"
files = [
    "icon_terminal.png",
    "icon_upgrade.png",
    "icon_contracts.png",
    "icon_messenger.png"
]

if not os.path.exists(assets_dir):
    os.makedirs(assets_dir)

decoded_bytes = base64.b64decode(GREEN_PIXEL_B64)

print(f"Generating placeholder assets in {assets_dir}...")

for filename in files:
    filepath = os.path.join(assets_dir, filename)
    if not os.path.exists(filepath):
        print(f"Creating {filename}")
        with open(filepath, "wb") as f:
            f.write(decoded_bytes)
    else:
        print(f"Skipping {filename} (already exists)")

print("Done.")
