import { CipherAlphabetMode } from './caesar';

export type LuauScriptKind = 'module' | 'standalone' | 'usage';

export interface LuauGeneratorOptions {
  kind: LuauScriptKind;
  mode: CipherAlphabetMode;
  strictTypes: boolean;
  sampleText: string;
  shiftKey: number;
}

function escapeLuauString(input: string): string {
  return input
    .replace(/\\/g, '\\\\')
    .replace(/"/g, '\\"')
    .replace(/\n/g, '\\n')
    .replace(/\r/g, '\\r')
    .replace(/\t/g, '\\t');
}

function buildCoreShiftFunction(mode: CipherAlphabetMode, strictTypes: boolean): string {
  const paramTypes = strictTypes ? '(text: string, shift: number): string' : '(text, shift)';
  const helperTypes = strictTypes ? '(value: number, modulus: number): number' : '(value, modulus)';

  const modHelper = [
    `local function positiveMod${helperTypes}`,
    `\treturn ((value % modulus) + modulus) % modulus`,
    `end`,
  ].join('\n');

  let bodyLines: string[] = [];

  if (mode === 'letters') {
    bodyLines = [
      `\t\tif byte >= 65 and byte <= 90 then`,
      `\t\t\t-- Uppercase A-Z`,
      `\t\t\tlocal shifted = positiveMod(byte - 65 + normalizedShift, 26)`,
      `\t\t\toutput[i] = string.char(65 + shifted)`,
      `\t\telseif byte >= 97 and byte <= 122 then`,
      `\t\t\t-- Lowercase a-z`,
      `\t\t\tlocal shifted = positiveMod(byte - 97 + normalizedShift, 26)`,
      `\t\t\toutput[i] = string.char(97 + shifted)`,
      `\t\telse`,
      `\t\t\toutput[i] = string.char(byte)`,
      `\t\tend`,
    ];
  } else if (mode === 'alphanumeric') {
    bodyLines = [
      `\t\tif byte >= 65 and byte <= 90 then`,
      `\t\t\t-- Uppercase A-Z`,
      `\t\t\tlocal shifted = positiveMod(byte - 65 + normalizedShift, 26)`,
      `\t\t\toutput[i] = string.char(65 + shifted)`,
      `\t\telseif byte >= 97 and byte <= 122 then`,
      `\t\t\t-- Lowercase a-z`,
      `\t\t\tlocal shifted = positiveMod(byte - 97 + normalizedShift, 26)`,
      `\t\t\toutput[i] = string.char(97 + shifted)`,
      `\t\telseif byte >= 48 and byte <= 57 then`,
      `\t\t\t-- Digits 0-9`,
      `\t\t\tlocal shifted = positiveMod(byte - 48 + normalizedShift, 10)`,
      `\t\t\toutput[i] = string.char(48 + shifted)`,
      `\t\telse`,
      `\t\t\toutput[i] = string.char(byte)`,
      `\t\tend`,
    ];
  } else {
    bodyLines = [
      `\t\tif byte >= 32 and byte <= 126 then`,
      `\t\t\t-- Printable ASCII characters (space through ~) and preserves newlines`,
      `\t\t\tlocal shifted = positiveMod(byte - 32 + normalizedShift, 95)`,
      `\t\t\toutput[i] = string.char(32 + shifted)`,
      `\t\telse`,
      `\t\t\toutput[i] = string.char(byte)`,
      `\t\tend`,
    ];
  }

  const shiftFn = [
    `local function shiftText${paramTypes}`,
    `\tlocal length = #text`,
    `\tif length == 0 then`,
    `\t\treturn ""`,
    `\tend`,
    ``,
    `\tlocal normalizedShift = math.round(shift)`,
    `\tlocal output = table.create(length)`,
    ``,
    `\tfor i = 1, length do`,
    `\t\tlocal byte = string.byte(text, i)`,
    ...bodyLines,
    `\tend`,
    ``,
    `\treturn table.concat(output)`,
    `end`,
  ].join('\n');

  return `${modHelper}\n\n${shiftFn}`;
}

export function generateLuauScript(options: LuauGeneratorOptions): string {
  const { kind, mode, strictTypes, sampleText, shiftKey } = options;
  const strictHeader = strictTypes ? '--!strict\n' : '';
  const roundedShift = Math.round(shiftKey);
  const safeSample = escapeLuauString(sampleText || 'Meet at the Secret Vault at 09:00!');

  if (kind === 'usage') {
    return [
      `${strictHeader}-- Place this in a Script (ServerScriptService) or LocalScript (StarterPlayerScripts)`,
      `-- Assumes the ModuleScript "CaesarCipher" is placed inside ReplicatedStorage`,
      ``,
      `local ReplicatedStorage = game:GetService("ReplicatedStorage")`,
      `local CaesarCipher = require(ReplicatedStorage:WaitForChild("CaesarCipher"))`,
      ``,
      `local CUSTOM_SHIFT_KEY = ${roundedShift}`,
      `local plainText = "${safeSample}"`,
      ``,
      `-- Encrypt the message with your custom shift key`,
      `local encrypted = CaesarCipher.Encrypt(plainText, CUSTOM_SHIFT_KEY)`,
      `print("Encrypted:", encrypted)`,
      ``,
      `-- Decrypt the cipher text using the same shift key`,
      `local decrypted = CaesarCipher.Decrypt(encrypted, CUSTOM_SHIFT_KEY)`,
      `print("Decrypted:", decrypted)`,
      ``,
      `-- Optional: verify round-trip integrity`,
      `assert(decrypted == plainText, "Decrypted text did not match original message!")`,
    ].join('\n');
  }

  const coreFunctions = buildCoreShiftFunction(mode, strictTypes);
  const encryptSig = strictTypes ? '(plainText: string, shiftKey: number): string' : '(plainText, shiftKey)';
  const decryptSig = strictTypes ? '(cipherText: string, shiftKey: number): string' : '(cipherText, shiftKey)';

  if (kind === 'standalone') {
    return [
      `${strictHeader}-- Standalone Roblox Script (place in ServerScriptService or StarterPlayerScripts)`,
      `-- Mode: ${mode === 'letters' ? 'Letters (A-Z, a-z)' : mode === 'alphanumeric' ? 'Alphanumeric (A-Z, a-z, 0-9)' : 'Printable ASCII (32-126)'}`,
      ``,
      coreFunctions,
      ``,
      `local function encrypt${encryptSig}`,
      `\treturn shiftText(plainText, shiftKey)`,
      `end`,
      ``,
      `local function decrypt${decryptSig}`,
      `\treturn shiftText(cipherText, -shiftKey)`,
      `end`,
      ``,
      `-- Example usage`,
      `local shiftKey = ${roundedShift}`,
      `local message = "${safeSample}"`,
      ``,
      `local cipherText = encrypt(message, shiftKey)`,
      `local recovered = decrypt(cipherText, shiftKey)`,
      ``,
      `print("Original :", message)`,
      `print("Encrypted:", cipherText)`,
      `print("Decrypted:", recovered)`,
    ].join('\n');
  }

  // Default: ModuleScript
  return [
    `${strictHeader}-- ModuleScript: ReplicatedStorage.CaesarCipher`,
    `-- Mode: ${mode === 'letters' ? 'Letters (A-Z, a-z)' : mode === 'alphanumeric' ? 'Alphanumeric (A-Z, a-z, 0-9)' : 'Printable ASCII (32-126)'}`,
    ``,
    `local CaesarCipher = {}`,
    ``,
    coreFunctions,
    ``,
    `--[[`,
    `\tEncrypts plain text by shifting characters forward by \`shiftKey\`.`,
    `]]`,
    `function CaesarCipher.Encrypt${encryptSig}`,
    `\treturn shiftText(plainText, shiftKey)`,
    `end`,
    ``,
    `--[[`,
    `\tDecrypts cipher text by shifting characters backward by \`shiftKey\`.`,
    `]]`,
    `function CaesarCipher.Decrypt${decryptSig}`,
    `\treturn shiftText(cipherText, -shiftKey)`,
    `end`,
    ``,
    `return CaesarCipher`,
  ].join('\n');
}
