# alarm-clock-review-line

A tiny deterministic program that validates and emits one alarm-clock review that gives five stars for volume and zero for mercy, evicting the sleeper and changing the locks. It checks length, form, and topic words, writes the line to `entry.txt`, and verifies the file round-trips byte for byte.

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```
