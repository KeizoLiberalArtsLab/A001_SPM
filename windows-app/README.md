# Windows offline distribution

Build on this Mac:

```sh
python3 mac-app/build.py
python3 windows-app/build.py                  # x64 and ARM64
python3 windows-app/build.py --arch x64       # x64 only
python3 windows-app/build.py --arch arm64     # ARM64 only
```

The Windows builder reuses the prepared Mac app's offline `resources/app` payload, preserving the same analysis engine. It verifies shared launcher/test sources match and pins Electron 45.5.0. It downloads official Windows Electron ZIPs, verifies their SHA256, checks PE architecture, includes all Electron files, and verifies each final ZIP's CRC. Outputs and download caches are ignored by Git.

Outputs: `release/SPM-Waveform-Lab-1.0.0-win-{x64,arm64}.zip` with SHA256 sidecars. Each archive contains a complete application folder, instructions, an optional `offline-test.cmd`, third-party licenses and a SHA256 file inventory.

The Windows executables are not code-signed. Windows execution is intentionally left to the user; packaging checks on macOS do not establish Windows runtime compatibility. Run the included test script and manual checklist in README.txt on the target Windows system.

Official packaging layout: https://www.electronjs.org/docs/latest/tutorial/application-distribution/
