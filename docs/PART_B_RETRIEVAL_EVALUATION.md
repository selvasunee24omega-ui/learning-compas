# Retrieval evaluation protocol v0.1
Research only. Eleven synthetic questions, eight alias records. No real family data.
Compare exact, Jaccard, BM25, all three fused, and each leave-one-channel-out configuration at k=3. Record per-case hits, precision@3, recall@3, MRR, negative abstention and false abstention. Negative abstention here measures empty candidate lists, not final answer safety.
Expected failure: solar fusion paraphrase has no shared tokens. Ambiguous dragonfly and fictional passport questions can produce lexical candidates; candidate relevance does not authorize answers.
Graph and vector tests remain separate until independently reviewed graph labels and actual embedding model outputs exist. Do not report synthetic vector geometry as semantic quality.
Before calibration: expand across domains, separate development and held-out cases by concept family, independently review relevance labels, add adversarial and multilingual cases, report uncertainty and latency on pinned environment. No production thresholds from this small dataset.
CI prints RETRIEVAL_ABLATION with seven configurations and per-case failures. Record actual results only after successful execution.

## Measured baseline
Verify 47332421578, commit 5f85265, job 145039178029: all steps passed. Exact P@3=.166667 R@3=.5 MRR=.5 negative abstention=1 false abstention=.5. Jaccard, BM25, full fusion and all three leave-one-out pairs each P@3=.291667 R@3=.875 MRR=.875 negative abstention=.333333 false abstention=.125. Exact failures expanded, paraphrase, expanded2, water; all other configurations paraphrase, ambiguous, unknown2. No demonstrated fusion gain on this small corpus. No production threshold or semantic quality claim.
