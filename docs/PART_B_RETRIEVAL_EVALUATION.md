# Retrieval evaluation protocol v0.1
Research only. Eleven synthetic questions, eight alias records. No real family data.
Compare exact, Jaccard, BM25, all three fused, and each leave-one-channel-out configuration at k=3. Record per-case hits, precision@3, recall@3, MRR, negative abstention and false abstention. Negative abstention here measures empty candidate lists, not final answer safety.
Expected failure: solar fusion paraphrase has no shared tokens. Ambiguous dragonfly and fictional passport questions can produce lexical candidates; candidate relevance does not authorize answers.
Graph and vector tests remain separate until independently reviewed graph labels and actual embedding model outputs exist. Do not report synthetic vector geometry as semantic quality.
Before calibration: expand across domains, separate development and held-out cases by concept family, independently review relevance labels, add adversarial and multilingual cases, report uncertainty and latency on pinned environment. No production thresholds from this small dataset.
CI prints RETRIEVAL_ABLATION with seven configurations and per-case failures. Record actual results only after successful execution.
