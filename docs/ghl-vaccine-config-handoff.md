# GHL Vaccine Config + Smoke Tests (Handoff)

This document summarizes the GoHighLevel (LeadConnector) schema keys + association IDs used for vaccine tracking, and how to verify them against a specific GHL location.

## Source Of Truth (GHL API)

- Objects in a location: `GET /objects/?locationId=<LOCATION_ID>`
- Association by key name: `GET /associations/key/<keyName>?locationId=<LOCATION_ID>`

In this repo, these are wrapped into scripts:

- `scripts/ghl-inspect-vaccine-config.mjs` (read-only)
- `scripts/ghl-smoke-test-vaccines.mjs` (creates + cleans up test records)

## Expected Schema Keys

- Pets: `custom_objects.pets`
- Vaccine Records: `custom_objects.vaccine_records`

## Expected Association Keys + IDs (Location: `dSMazNc3NkiqdkOVHX1x`)

This location has multiple user-defined Pet↔Vaccine associations:

- `vaccine` → `68dd7b36450c11e1da043cc5`
- `pet_vaccine_records` → `690628651e8d5f9dee9dd0e2`
- (also present) `vaccine_records` (Contact↔Vaccine Records)

## What The Staff Portal Uses

- Vaccine record object key: `custom_objects.vaccine_records`
- Pet↔Vaccine association:
  - Primary write ID: `petVaccineAssociationId` in `src/config/organization/default.ts`
  - Read fallbacks: `petVaccineAssociationIds` in `src/config/organization/default.ts`
  - Optional env override (recommended for cross-portal alignment): `VITE_GHL_PET_VACCINE_ASSOCIATION_ID` (see `.env.example`)

## How To Verify (Run These)

### 1) Inspect object keys + association IDs (no writes)

Ensure you have a token + location id available via one of:

- `VITE_DEV_GHL_ACCESS_TOKEN` + `VITE_DEV_GHL_LOCATION_ID` (matches this Vite project’s dev-bypass envs), or
- `GHL_API_TOKEN` + `GHL_LOCATION_ID`

Run:

- `npm run ghl:inspect:vaccine`

Expected:

- Object keys include `custom_objects.vaccine_records`
- `/associations/key/vaccine` returns id `68dd7b36450c11e1da043cc5`
- `/associations/key/pet_vaccine_records` returns id `690628651e8d5f9dee9dd0e2`

### 2) Smoke test (writes): create pet + vaccine + associate + fetch + cleanup

Run:

- `npm run ghl:smoke:vaccine`

Success criteria:

- Script prints JSON including:
  - `vaccineObjectKeyUsed: "custom_objects.vaccine_records"`
  - `verified.relationFoundOnPet: true`
  - `verified.fetchedStatus: "Pending"`
  - `cleanup.*.ok: true` (best-effort)

Notes:

- The script resolves the Pet↔Vaccine association ID by key `vaccine` unless you explicitly set `VITE_GHL_PET_VACCINE_ASSOCIATION_ID` / `PET_VACCINE_ASSOCIATION_ID`.
- The script loads `.env.local` and `.env` without printing secret values (see `scripts/ghl-env.mjs`).

