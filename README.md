# Fastest Bulk IBAN Checksum Validator in Node

[![make.fun bounty](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
[![rank](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/NewLearnerDesign/iban-validator-20261220/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
[![reward](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/NewLearnerDesign/iban-validator-20261220/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)

Bounty: https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9

Side-job entry for make.fun bounty `u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9`
($2 pool, 3 places, free entry, closes 21 Dec 2026 04:00 UTC / 11:00 WIB).

`main.mjs`: single byte pass over the input buffer, strips spaces and
uppercases inline, validates ISO 13616 shape (15–34 chars,
`^[A-Z]{2}\d{2}[A-Z0-9]+$`), then mod-97 over the rearranged string
(letters expand to two digits). Reads `/input/*.in` → `/output/*.out`
when present, otherwise stdin → stdout. Output `<CC> VALID|INVALID`
per line (`XX INVALID` when fewer than 2 leading ASCII letters).

Local test: official sample passes (GB VALID / DE INVALID / XX INVALID);
known-valid DE89…3000 and FR14…2606 validate; 100k random DE lines in
~0.16s wall including Node startup on the dev VM.
