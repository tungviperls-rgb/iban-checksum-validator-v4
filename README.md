[![make.fun · u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
[![rank](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/tungviperls-rgb/iban-checksum-validator-v4/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
[![reward](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/tungviperls-rgb/iban-checksum-validator-v4/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)

# Fastest Bulk IBAN Checksum Validator in Node

Reads every `/input/<id>.in` file (one IBAN per line) and writes
`/output/<id>.out` with `<CC> VALID` or `<CC> INVALID` per line
(`XX INVALID` when the first two non-space characters are not ASCII letters).
Spaces are stripped and letters uppercased; an IBAN is valid when it is
15–34 characters, matches `[A-Z]{2}[0-9]{2}[A-Z0-9]+`, and its rearranged
mod-97 checksum equals 1.

The validator is a single byte-level pass over each file: every byte is
mapped through a 256-entry table to its mod-97 value (folding uppercasing
and character validation into one lookup), then a 36×36 pair table advances
the checksum two characters per modulo operation. Output is written into a
preallocated buffer with no per-line string allocation.

Input/output directories can be overridden with the `MAKEFUN_INPUT_DIR` and
`MAKEFUN_OUTPUT_DIR` environment variables (defaults `/input` and `/output`).

## Run it

```sh
node main.mjs
```

Entered in the make.fun bounty:
https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9
