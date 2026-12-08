# Bricklix Commercial Operations

This directory is a standalone Vercel application. The company site and the CRM use separate Vercel projects. Point this project at the CRM branch with Root Directory set to this folder and Framework Preset set to Other. The CRM requires Node.js 24 and a private Vercel Blob store connected to the deployment.

## Production setup

- Create an internal Google Auth Platform OAuth app in the Bricklix organization. Create a Web application client with the single exact redirect URL at the CRM production origin followed by /api/auth-callback. Enable Gmail and Google Calendar APIs in the same Google Cloud project.
- Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET to the CRM Vercel project's Production environment. Set CRM_ORIGIN to the exact primary HTTPS origin without a trailing slash. Set CRM_SECRET and CRON_SECRET to separate, randomly generated secrets of at least 32 bytes, encoded as base64url. Keep secrets out of Git and chat.
- Set CRM_ADMINS to the comma-separated company email addresses with administration authority. Set CRM_TEAM to the initial comma-separated roster. Other verified users in the Bricklix Google Workspace domain can sign in as operators. Each configured email must be a @bricklix.com account.
- Confirm the private store injects BLOB_READ_WRITE_TOKEN into Production. Redeploy after configuring environmental values. /api/health reports whether Google sign-in is configured and storage responds. It does not expose values.
- Sign in as an administrator. Open Workspace setup to connect the Google account that owns the shared deliverables calendar and sends digests. Save its Calendar ID from Calendar settings. The existing Apps Script calendar can be used if the same Google account owns it. Grant the relevant team members calendar access in Google Calendar. The app uses only Gmail send, owned-calendar event access and basic identity.
- If moving real records, export the old workspace's journal, confirm the new workspace is empty, and restore the file through Workspace setup. Reconcile open actions and keep only one production reminder schedule active after the switch. Historical data and reminder delivery claims stay in the private store.

The deployment runs a daily job at 04:00 UTC, corresponding to 09:00 Asia/Karachi. Vercel may execute the job within the allowed schedule window. Workspace setup can immediately sync calendar changes without sending email. Job delivery claims are written before email submission. A rejected or uncertain send is flagged for review and held for the remainder of that day to prevent automatic duplicate messages.

Application-level access checks protect every CRM page, API and mutation. Sign-in uses Google OpenID Connect with PKCE and verifies the signed ID token, audience, nonce, hosted domain and verified exact email domain. A four-hour HttpOnly Secure session cookie allows access from the canonical production origin. Deactivated Workspace accounts cannot start a new session. Changing CRM_SECRET invalidates sessions and requires reconnecting Google Workspace.

CRM data lives in a private, versioned JSON workspace with conditional writes and an append-only opportunity journal. This configuration targets a small operations team. Export the journal regularly and plan a database migration before reaching the workspace size limit. The public repository contains source code and fictional fixture data.

## Local checks

Run npm install, npm run build, and npm test. For a locally authenticated browser use an HTTPS development origin and a separate Google OAuth client, private store, and calendar. Do not point a development environment at production data.


## Bricklix MCP

The remote Streamable HTTP endpoint is `https://bricklix-crm.vercel.app/mcp`.
Connect it as a private custom MCP server in an eligible ChatGPT workspace using
OAuth with dynamic client registration. The OAuth discovery endpoints are
`/.well-known/oauth-protected-resource/mcp` and `/.well-known/oauth-authorization-server`.
No shared API token is required.

Each staff member signs in using their approved Bricklix Google Workspace account.
`CRM_TEAM` and `CRM_ADMINS` govern access to both the CRM and MCP. The default
team is Anas, Kashif and Support. Connectors request `crm:read crm:write`, and
uses that make changes are attributed to the signed-in Bricklix user. An OAuth
grant can be disabled from Workspace → ChatGPT connection.

The tools cover opportunities, action items, customer/vendor directory and
codes, incoming vendor offers, and customer quotation revisions. Quotes use the
CRM's landed cost, gross margin and GST calculation. Sending customer documents
is a separate action in Commercial desk.

## Import an AMF Drive archive

In Commercial desk → Sources, the managing director or an administrator can select the ZIP,
review the matching file counts and import the archive. Originals are hashed
and held privately. Reimporting an identical file preserves its filing. The
importer recognizes the AMF CNC/CMM and 3D-printing opportunities and creates
historical opportunity records when they are absent. Registration records and
board resolutions are outside this import.

When official blank Word and PDF letterheads are present, the importer
validates and activates both for future RFQs and customer quotations generated
from Commercial desk. Each generated document keeps its letterhead version.
