# Change Management Execution SOP

| Field | Value |
| --- | --- |
| Document ID | SOP-010 |
| Version | 2.0-draft |
| Status | Draft for Owner review. Not approved. Not in force. |
| Written | 31 December 2026 |
| Owner | Owner, Founder, and Counsel |
| Related policy | POL-007 |

## 1. Purpose

This procedure executes a Halogate V1 change from review through deploy.

## 2. Procedure

1. Identify the change and the runtime it affects: Node, Cloudflare, or both.
2. Keep Node with Postgres and Worker with D1 aligned when persistence changes.
3. Run the checks required by POL-007 and POL-011.
4. Merge only after review.
5. Deploy only after Owner authorization, and only to Worker `halogate`, D1 `halogate-v1`, and `halogate.io`.
6. After deploy, check `https://halogate.io/api/health` and `/status`.
7. If the deploy fails, roll back and record the incident under SOP-013.

Halogate shall not be deployed to a VybeCheck Worker. `workers_dev` and `preview_urls` shall remain false.

## 3. Records

Retain the change record, test result, and deploy note.

## 4. Contact

`security@halogate.io`

## 5. Approval

This document is a draft prepared for Owner review. Writing is not approval.

| Role | Name | Action | Date | Signature |
| --- | --- | --- | --- | --- |
| Owner, Founder, and Counsel |  | Approve or reject |  |  |
