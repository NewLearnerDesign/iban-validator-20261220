// Fastest Bulk IBAN Checksum Validator — single byte pass, deferred mod-97.
// Reads IBANs (one per line) from /input/*.in -> /output/*.out when present,
// otherwise stdin -> stdout. Output: '<CC> VALID|INVALID' per line.
import fs from 'node:fs';

function processBuffer(buf) {
  const out = [];
  const line = new Int16Array(128);
  let len = 0;
  const flush = () => {
    // strip spaces, uppercase into line[]
    const n = len;
    let cc = 'XX';
    if (n >= 2) {
      const a = line[0], b = line[1];
      if (a >= 65 && a <= 90 && b >= 65 && b <= 90)
        cc = String.fromCharCode(a, b);
    }
    let valid = false;
    if (cc !== 'XX' && n >= 15 && n <= 34) {
      valid = true;
      // positions 2,3 must be digits; rest alphanumeric (already uppercased)
      for (let i = 2; i < n; i++) {
        const c = line[i];
        const digit = c >= 48 && c <= 57;
        if (i < 4 ? !digit : !(digit || (c >= 65 && c <= 90))) { valid = false; break; }
      }
      if (valid) {
        // mod-97 over rearranged string: chars 4..n-1 then 0..3
        let mod = 0;
        for (let k = 0; k < n; k++) {
          const c = line[k < n - 4 ? k + 4 : k - (n - 4)];
          if (c >= 65) { // letter -> two digits (10..35)
            const v = c - 55;
            mod = (mod * 100 + v) % 97;
          } else {
            mod = (mod * 10 + (c - 48)) % 97;
          }
        }
        valid = mod === 1;
      }
    }
    out.push(cc + (valid ? ' VALID' : ' INVALID'));
    len = 0;
  };
  for (let i = 0; i < buf.length; i++) {
    let c = buf[i];
    if (c === 10) { flush(); continue; }
    if (c === 32 || c === 13 || c === 9) continue; // strip spaces/CR/tab
    if (c >= 97 && c <= 122) c -= 32; // uppercase
    if (len < 128) line[len++] = c; else len++;
  }
  if (len) flush();
  return out.length ? out.join('\n') + '\n' : '';
}

let files = null;
try {
  files = fs.readdirSync('/input').filter(f => f.endsWith('.in'));
} catch { files = null; }

if (files && files.length) {
  fs.mkdirSync('/output', { recursive: true });
  for (const f of files) {
    const data = fs.readFileSync('/input/' + f);
    fs.writeFileSync('/output/' + f.slice(0, -3) + '.out', processBuffer(data));
  }
} else {
  const data = fs.readFileSync(0);
  process.stdout.write(processBuffer(data));
}
