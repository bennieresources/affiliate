# Affiliate OS V1–V6

This repository contains one Affiliate Operating System with maturity-controlled features rather than six separate applications.

## Modes

- OFF: feature does not run.
- OBSERVE: analysis only; no mutation.
- ASSIST: create recommendations, briefs or candidate jobs that require approval.
- ACTIVE: execute bounded actions that pass dependencies and quality checks.
- AUTONOMOUS: make and execute decisions inside configured guardrails.

## Versions

V1 Revenue Foundation includes revenue analytics, affiliate program data, link management and attribution.

V2 Opportunity Intelligence includes discovery, scoring, merchant economics and query clustering.

V3 Content Production includes research, briefs, draft skeletons, internal linking, schema, QA and guarded auto-publishing.

V4 Conversion Optimisation includes conversion tracking, CTA optimisation, experiments, decision tools and adaptive merchandising.

V5 Optimisation and Refresh includes stale-content monitoring, ranking decay, offer freshness and approved automatic refreshes.

V6 Autonomous Scale includes programmatic candidates, autonomous expansion, validated-template publishing, AI citation observations and revenue-based allocation.

## Safety

Feature dependencies are enforced by the backend for ACTIVE and AUTONOMOUS modes unless the owner explicitly applies a manual override. Global kill switches can block content generation, auto publishing, automatic edits, external requests, affiliate link changes or the entire system.

The system never advances a feature mode automatically. Achievement gates only recommend the next phase.

## Publishing guardrail

Auto-publishing only considers content queue items with status approved, qualityScore of at least 85, and a complete article payload. Default mode is OFF.

Automatic refresh similarly requires an approved refresh job with a proposed article payload. Default mode is OFF.

## API

GET /api/affiliate-os/overview
PATCH /api/affiliate-os/features/:key
POST /api/affiliate-os/kill-switch
POST /api/affiliate-os/evaluate
POST /api/affiliate-os/cycle

The cycle endpoint defaults to a dry-run preview unless dryRun is explicitly false.
