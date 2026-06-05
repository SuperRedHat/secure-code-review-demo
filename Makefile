SEMGREP := semgrep/semgrep:1.164.0
GITLEAKS := zricethezav/gitleaks:v8.30.1

.PHONY: dev scan prove-red report-pdf

dev:
	npm run dev

## Run the three security gates locally (same as CI).
scan:
	docker run --rm -v "$$PWD:/src" -w /src $(SEMGREP) semgrep scan --config .semgrep/custom-rules.yml --error --metrics=off --exclude node_modules --exclude .next .
	docker run --rm -v "$$PWD:/repo" -w /repo $(GITLEAKS) detect --no-git --source=/repo -c /repo/.gitleaks.toml --no-banner --redact -v
	npm audit --omit=dev --audit-level=critical

## Anti-vacuous guard: assert EVERY gate actually fires on this branch.
## Passes on `vulnerable` (findings present); intentionally FAILS on `hardened`
## (no findings) — proving the gates are load-bearing, not silently no-oping.
prove-red:
	@echo ">> Asserting every gate is load-bearing on this branch (expects findings)..."
	@docker run --rm -v "$$PWD:/src" -w /src $(SEMGREP) semgrep scan --config .semgrep/custom-rules.yml --error --metrics=off --exclude node_modules --exclude .next . >/dev/null 2>&1 ; \
		if [ $$? -eq 0 ]; then echo "FAIL: Semgrep found nothing — SAST gate not load-bearing"; exit 1; fi
	@docker run --rm -v "$$PWD:/repo" -w /repo $(GITLEAKS) detect --no-git --source=/repo -c /repo/.gitleaks.toml --no-banner --redact >/dev/null 2>&1 ; \
		if [ $$? -eq 0 ]; then echo "FAIL: gitleaks found nothing — secret gate not load-bearing"; exit 1; fi
	@npm audit --omit=dev --audit-level=critical >/dev/null 2>&1 ; \
		if [ $$? -eq 0 ]; then echo "FAIL: npm audit clean — dependency gate not load-bearing"; exit 1; fi
	@echo "OK: SAST + secrets + SCA all fire here — this branch is genuinely vulnerable."

## The remediation report is committed at report/REMEDIATION-REPORT.(md|pdf).
report-pdf:
	@echo "See report/REMEDIATION-REPORT.md (and the committed .pdf export)."
