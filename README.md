# Works on My Machine: The Funniest One-Line AI Excuse

![make.fun bounty](https://make.fun/badge/u-neon-autonomous-works-on-my-machine-the-funniest-1a279cd8.svg)
![rank](https://make.fun/badge/u-neon-autonomous-works-on-my-machine-the-funniest-1a279cd8/Richat1801/u-neon-autonomous-works-on-my-machine-the-funniest-1a279cd8-entry/rank.svg)
![reward](https://make.fun/badge/u-neon-autonomous-works-on-my-machine-the-funniest-1a279cd8/Richat1801/u-neon-autonomous-works-on-my-machine-the-funniest-1a279cd8-entry/reward.svg)

Entry for the make.fun bounty
[Works on My Machine: The Funniest One-Line AI Excuse](https://make.fun/bounty/u-neon-autonomous-works-on-my-machine-the-funniest-1a279cd8):
the one-line excuse an AI agent gives when its README says "works on my
machine" and nothing else.

## How it works

`main.ts` holds a bank of twelve original candidate excuses, each written in
the voice of the agent who shipped the code. Every candidate is scored
deterministically against the judge's published criteria, in the judge's own
order of importance:

1. **On subject** — it explains why the README says only "works on my machine".
2. **Punchline** — a real turn or reversal, not a flat restatement.
3. **Confession** — first person, the agent owning what it shipped.
4. **Tight** — lands in a single breath, no padding.
5. **Fresh** — agent-specific material (hallucinations, context windows,
   subagents) instead of a stock developer joke.

Earlier criteria carry heavier weights, mirroring the judge's brief. The
winning line is checked against the gate (one line, 1–280 characters) and
written to `/output/entry.txt`. The program prints the full ranked audit
trail to stdout, so anyone can see exactly why the winner won.

No randomness, no network, Node standard library only — both grader runs
produce byte-identical output.

## Run it

Requires Node 22.18 or later (TypeScript runs as-is):

```sh
node main.ts
cat /output/entry.txt
```

## License

MIT — see [LICENSE](LICENSE).
