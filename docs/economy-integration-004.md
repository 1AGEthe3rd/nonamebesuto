# NNB Economy integration 004 — proposed contract
Disconnected. No live API contracts verified.
- Page authenticates stable account subjects; never trust handles or URL parameters.
- Work authorizes assignments and terms; Quest authorizes missions and competition eligibility.
- NNB collects evidence, never authorizes its own rewards.
- Cash owns canonical balances and funded settlement.
Lifecycle: verified identity -> accepted assignment -> submitted evidence -> independent review -> funded authorization -> settlement.
Proposed records: assignment (issuer, assignmentId, subjectId, termsVersion, fundingReference, integer reward, currency); submission (submissionId, assignmentId, subjectId, evidenceReference); approval (approvalId, submissionId, reviewerId, decision, approved amount); settlement (issuer-scoped idempotency key, approvalId, fundingReference, recipient, integer amount, currency, receiptId).
Cash must atomically validate approval, funding, recipient and idempotency, debit funded source and credit recipient. Identical retries return original receipt; conflicting retries reject. Reconcile unknown outcomes. Require server-side access controls, audit, privacy, anti-cheat, reversal policy and legal review. No secrets in browser or URL. Local practice and sandbox are not authoritative. No activation without explicit approval.
