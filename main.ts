// Bulk IBAN checksum validator.
// Input: /input/<id>.in files when that directory has any, else stdin.
// Output: one "<CC> VALID" or "<CC> INVALID" line per input line,
// written to /output/<id>.out for file mode, else stdout.
// Rules: spaces removed, letters uppercased, length 15..34,
// two country letters, two check digits, then alphanumerics,
// and the rearranged value must be congruent to 1 modulo 97.
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";

const SPACE = 32;
const TAB = 9;
const CR = 13;
const LF = 10;
const ZERO = 48;
const NINE = 57;
const UPPER_A = 65;
const UPPER_Z = 90;
const LOWER_A = 97;
const LOWER_Z = 122;

function isDigit(c: number): boolean {
  return c >= ZERO && c <= NINE;
}

function isUpper(c: number): boolean {
  return c >= UPPER_A && c <= UPPER_Z;
}

// Validate one cleaned line held in `buf[0..n)`.
function verdict(buf: Uint8Array, n: number): string {
  let country = "XX";
  if (n >= 2 && isUpper(buf[0]) && isUpper(buf[1])) {
    country = String.fromCharCode(buf[0], buf[1]);
  }
  if (country === "XX" || n < 15 || n > 34) return country + " INVALID";
  if (!isDigit(buf[2]) || !isDigit(buf[3])) return country + " INVALID";
  for (let i = 4; i < n; i++) {
    if (!isDigit(buf[i]) && !isUpper(buf[i])) return country + " INVALID";
  }
  // Walk the rearranged IBAN (body first, then country + check digits),
  // folding each character into the running remainder. Letters expand
  // to two decimal digits (A=10 .. Z=35), so they shift by two places.
  let remainder = 0;
  for (let step = 0; step < n; step++) {
    const c = step < n - 4 ? buf[step + 4] : buf[step - (n - 4)];
    if (isUpper(c)) {
      remainder = (remainder * 100 + (c - UPPER_A + 10)) % 97;
    } else {
      remainder = (remainder * 10 + (c - ZERO)) % 97;
    }
  }
  return country + (remainder === 1 ? " VALID" : " INVALID");
}

// Single pass over the raw bytes: normalise each line in place into a
// small scratch buffer, emit its verdict at every newline.
function processAll(data: Buffer): string {
  const scratch = new Uint8Array(256);
  const lines: string[] = [];
  let kept = 0;
  let overflow = false;
  const finishLine = (): void => {
    lines.push(verdict(scratch, overflow ? scratch.length : kept));
    kept = 0;
    overflow = false;
  };
  for (let i = 0; i < data.length; i++) {
    let c = data[i];
    if (c === LF) {
      finishLine();
      continue;
    }
    if (c === SPACE || c === TAB || c === CR) continue;
    if (c >= LOWER_A && c <= LOWER_Z) c -= 32;
    if (kept < scratch.length) scratch[kept++] = c;
    else overflow = true;
  }
  if (kept > 0 || overflow) finishLine();
  return lines.length === 0 ? "" : lines.join("\n") + "\n";
}

function main(): void {
  let inputs: string[] = [];
  try {
    inputs = readdirSync("/input").filter((name) => name.endsWith(".in"));
  } catch {
    inputs = [];
  }
  if (inputs.length > 0) {
    mkdirSync("/output", { recursive: true });
    for (const name of inputs) {
      const raw = readFileSync("/input/" + name);
      writeFileSync("/output/" + name.slice(0, -3) + ".out", processAll(raw));
    }
    return;
  }
  process.stdout.write(processAll(readFileSync(0)));
}

main();
