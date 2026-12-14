# Caesar Luau

An interactive **Roblox Luau Caesar cipher** workbench and script generator. Test encryption and decryption live in the browser with any custom shift key, inspect character mappings or brute-force candidates, and copy or download the matching Luau script directly into Roblox Studio.

## Features

- **Live Cipher Tester**: Encrypt and decrypt text in real time with positive, negative, or large custom shift keys (automatically normalized with positive modulo arithmetic).
- **Selectable Character Scopes**:
  - **Letters (`A–Z`, `a–z`)**: Classic Caesar cipher that preserves case, spaces, digits, and punctuation.
  - **Alphanumeric (`A–Z`, `a–z`, `0–9`)**: Shifts letters mod 26 and digits mod 10.
  - **Printable ASCII (`32–126`)**: Shifts all printable ASCII characters mod 95 while preserving newlines.
- **Roblox Luau Script Generator**: Generates clean, `table.create` / `table.concat`-optimized Luau code matching your chosen scope and shift key:
  - `ModuleScript` (`ReplicatedStorage.CaesarCipher`)
  - `Standalone Script` (`ServerScriptService` / `StarterPlayerScripts`)
  - `Usage Example`
  - Optional `--!strict` Luau type annotations toggle, one-click copy, and `.luau` file download.
- **Shift Mapping & Key Finder**: View the exact character-by-character substitution grid or test all possible shift keys against unknown ciphertext.

## Using the Generated Script in Roblox Studio

1. Insert a **ModuleScript** inside `ReplicatedStorage` and rename it `CaesarCipher`.
2. Copy the **ModuleScript** code from the app and paste it into `CaesarCipher`.
3. Require and call it from any `Script` or `LocalScript`:

```lua
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local CaesarCipher = require(ReplicatedStorage:WaitForChild("CaesarCipher"))

local shiftKey = 7
local encrypted = CaesarCipher.Encrypt("Meet at the Secret Vault!", shiftKey)
local decrypted = CaesarCipher.Decrypt(encrypted, shiftKey)

print(encrypted) -- Tlha ha aol Zljyla Chbsa!
print(decrypted) -- Meet at the Secret Vault!
```

> **Note:** A Caesar cipher is designed for in-game puzzles, secret codes, and light obfuscation—not for securing sensitive data or protecting against exploits.

## Local Development

```bash
npm install
npm run dev
```

- **Build for production**: `npm run build`
- **Type-check**: `npm run lint`

## Project Structure

- `src/App.tsx` — Main workbench interface and cipher controls
- `src/lib/caesar.ts` — Cipher transformation, alphabet mapping, and brute-force helpers
- `src/lib/luauGenerator.ts` — Roblox Luau code generator for ModuleScript, Standalone, and Usage views
- `src/components/LuauCodeBlock.tsx` — Syntax-highlighted Luau viewer with copy and `.luau` download
- `src/components/ShiftInspector.tsx` — Character shift map and all-shifts key finder
