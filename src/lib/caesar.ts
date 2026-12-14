export type CipherAlphabetMode = 'letters' | 'alphanumeric' | 'ascii';
export type CipherOperation = 'encrypt' | 'decrypt';

export interface CharacterTransform {
  index: number;
  inputChar: string;
  outputChar: string;
  inputCode: number;
  outputCode: number;
  shifted: boolean;
}

export function positiveMod(value: number, modulus: number): number {
  return ((value % modulus) + modulus) % modulus;
}

export function transformChar(
  char: string,
  shift: number,
  mode: CipherAlphabetMode
): { outputChar: string; shifted: boolean } {
  const code = char.charCodeAt(0);
  const roundedShift = Math.round(shift);

  if (mode === 'ascii') {
    if (code >= 32 && code <= 126) {
      const normalized = positiveMod(code - 32 + roundedShift, 95);
      return { outputChar: String.fromCharCode(32 + normalized), shifted: true };
    }
    return { outputChar: char, shifted: false };
  }

  if (code >= 65 && code <= 90) {
    const normalized = positiveMod(code - 65 + roundedShift, 26);
    return { outputChar: String.fromCharCode(65 + normalized), shifted: true };
  }

  if (code >= 97 && code <= 122) {
    const normalized = positiveMod(code - 97 + roundedShift, 26);
    return { outputChar: String.fromCharCode(97 + normalized), shifted: true };
  }

  if (mode === 'alphanumeric' && code >= 48 && code <= 57) {
    const normalized = positiveMod(code - 48 + roundedShift, 10);
    return { outputChar: String.fromCharCode(48 + normalized), shifted: true };
  }

  return { outputChar: char, shifted: false };
}

export function runCaesarCipher(
  text: string,
  shift: number,
  operation: CipherOperation,
  mode: CipherAlphabetMode
): {
  output: string;
  transforms: CharacterTransform[];
  shiftedCount: number;
  preservedCount: number;
} {
  const effectiveShift = operation === 'encrypt' ? Math.round(shift) : -Math.round(shift);
  const transforms: CharacterTransform[] = [];
  let output = '';
  let shiftedCount = 0;
  let preservedCount = 0;

  for (let i = 0; i < text.length; i += 1) {
    const inputChar = text[i];
    const { outputChar, shifted } = transformChar(inputChar, effectiveShift, mode);
    output += outputChar;

    if (shifted) {
      shiftedCount += 1;
    } else {
      preservedCount += 1;
    }

    transforms.push({
      index: i,
      inputChar,
      outputChar,
      inputCode: inputChar.charCodeAt(0),
      outputCode: outputChar.charCodeAt(0),
      shifted,
    });
  }

  return {
    output,
    transforms,
    shiftedCount,
    preservedCount,
  };
}

export function getEffectiveModShift(shift: number, mode: CipherAlphabetMode): number {
  const rounded = Math.round(shift);
  if (mode === 'ascii') return positiveMod(rounded, 95);
  return positiveMod(rounded, 26);
}

export function getAlphabetMapping(shift: number, operation: CipherOperation): Array<{
  plain: string;
  cipher: string;
}> {
  const effectiveShift = operation === 'encrypt' ? Math.round(shift) : -Math.round(shift);
  const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  return letters.split('').map((plain) => ({
    plain,
    cipher: transformChar(plain, effectiveShift, 'letters').outputChar,
  }));
}

export function getDigitMapping(shift: number, operation: CipherOperation): Array<{
  plain: string;
  cipher: string;
}> {
  const effectiveShift = operation === 'encrypt' ? Math.round(shift) : -Math.round(shift);
  const digits = '0123456789';
  return digits.split('').map((plain) => ({
    plain,
    cipher: transformChar(plain, effectiveShift, 'alphanumeric').outputChar,
  }));
}

export function generateBruteForceCandidates(
  cipherText: string,
  mode: CipherAlphabetMode
): Array<{ shift: number; decrypted: string }> {
  const maxShift = mode === 'ascii' ? 94 : 25;
  const candidates: Array<{ shift: number; decrypted: string }> = [];

  for (let shift = 1; shift <= maxShift; shift += 1) {
    const { output } = runCaesarCipher(cipherText, shift, 'decrypt', mode);
    candidates.push({ shift, decrypted: output });
  }

  return candidates;
}
