# Team Live password (light_signup) — API reference

API reference for **setting an employee’s password** so they can sign in to **Team Live** at `HARRI_EMPLOYEE_URL` using that employee’s **email** and the **`password`** you send here (see [`harri-playwright-login`](../../../.cursor/skills/harri/auth/harri-playwright-login/SKILL.md)). This flow is **API-only** (not CoreHR profile UI). It runs in **two steps**: obtain an **OAuth2 access token** (Amazon Cognito `client_credentials`), then call the gateway **light_signup** resource with that token.

**When to use:** After creating the person ([create employee — API](./create-employee-api.md) or CoreHR hire [UI](./create-employee.md)), when a test needs a **known password** for the **employee** app.

`HARRI_API_URL` and Cognito variables come from the `.env` file (see `.env.example`).

---

## Step 1 — OAuth2 token (Cognito `client_credentials`)

Request an **access token** using the machine client. **Do not** use the employer browser session Bearer token from `users/info` for this call — use the Cognito credentials in `.env`.

| Item | Value |
| --- | --- |
| **Method** | `POST` |
| **URL** | `$HARRI_COGNITO_DEV_OAUTH_TOKEN_URL` (full token endpoint URL, typically ends with `/oauth2/token`; pool/host is **environment-specific**) |
| **Content-Type** | `application/x-www-form-urlencoded` |
| **Body (form)** | `grant_type=client_credentials` · `client_id=$HARRI_COGNITO_CLIENT_ID` · `client_secret=$HARRI_COGNITO_CLIENT_SECRET` |

**Response (JSON):** includes **`access_token`** (use as `Bearer` in step 2). `expires_in` is typically on the order of an hour; obtain a new token if step 2 returns `401`.

---

## Step 2 — light_signup (gateway)

| Item | Value |
| --- | --- |
| **Method** | `POST` |
| **URL** | `$HARRI_API_URL/core/api/v1/resource/light_signup` |
| **Content-Type** | `application/json` |
| **Authorization** | `Bearer {access_token from step 1}` |

`HARRI_API_URL` is the same base URL as [create employee — API](./create-employee-api.md) (no trailing slash).

---

## `harri_id` vs `data.id` (create response) vs profile URL

| Id | Typical source | Use for `light_signup` `user_id` |
| --- | --- | --- |
| **`data.harri_id`** | **`POST .../teamlive/brands/{brandId}/users`** success body (create employee API or the same call fired by the CoreHR wizard) | **Yes** — this is the value the gateway expects. |
| **`data.id`** | Same create response | **No** — wrong field for `light_signup`; often matches CoreHR **`user_id`** query param but **not** the Harri id the password API resolves. |
| **Profile URL `user_id`** | CoreHR `/core-hr/profile-details?user_id=…` | **No** — same pitfall as using **`data.id`**; read **`data.harri_id`** from the **create POST response** (e.g. capture network from the wizard) or from a profile API payload that exposes **`harri_id`**. |

If `user_id` does not match the **`harri_id`** for the person you just created, the call may return **User not found** or target the wrong account.

If the person was **created in CoreHR UI only**, capture the **`POST …/teamlive/brands/…/users`** response in the browser and use **`data.harri_id`** from that JSON — do not substitute **`data.id`** or the profile URL query alone.

---

## Payload attributes (step 2)

Field resolution rules follow [`harri-api/SKILL.md`](../../../.cursor/skills/harri/api/harri-api/SKILL.md) (STATIC / DYNAMIC / AUTO).

| Attribute | Value Nature | STATIC Value Options | DYNAMIC Value Source | AUTO Value Format | Note |
| --- | --- | --- | --- | --- | --- |
| `first_name` | **DYNAMIC** | — | same person as create | — | Should match the employee record. |
| `last_name` | **DYNAMIC** | — | same person as create | — | Should match the employee record. |
| `password` | DYNAMIC / STATIC | — | test case or generated secret | strong random if unspecified | Use the **same** string when logging into Team Live in that run. |
| `user_id` | **DYNAMIC** | — | **`data.harri_id`** from create-employee **`POST …/teamlive/brands/{brandId}/users`** response | — | **Not** `data.id` or profile URL `user_id`. |

### Example body

```json
{
  "first_name": "string",
  "last_name": "string",
  "password": "string",
  "user_id": 0
}
```

---

## Field notes

| Field | Notes |
| --- | --- |
| `user_id` | Numeric **`data.harri_id`** from [create employee — API](./create-employee-api.md) success body (same field when the CoreHR wizard triggers the create POST). |
| `first_name` / `last_name` | Align with the created employee; mismatches may cause errors depending on server validation. |
| `password` | Set to the password you will use for Team Live login in automation. Do not commit real passwords. |

---

## Success

HTTP **200** — typical JSON shape includes success status, e.g. `status` / `data` indicating completion (exact fields may vary by build).

On failure, confirm step 1 token is valid, `user_id` is **`data.harri_id`** (not `data.id`) from the create-user response, and `HARRI_API_URL` matches the environment you used to create the user.

---

## Environment variables

| Variable | Purpose |
| --- | --- |
| `HARRI_COGNITO_DEV_OAUTH_TOKEN_URL` | Full Cognito OAuth2 **token** URL (`POST` target for `client_credentials`). |
| `HARRI_COGNITO_CLIENT_ID` | Cognito app client id. |
| `HARRI_COGNITO_CLIENT_SECRET` | Cognito app client secret — **secret**; never commit real values, only in local `.env`. |
| `HARRI_API_URL` | Gateway base for step 2 (same as other Harri API calls). |

---

## Skill and related auth

- **Create employee** uses the **browser** Bearer pattern from [`.cursor/skills/harri/api/harri-api/SKILL.md`](../../../.cursor/skills/harri/api/harri-api/SKILL.md) (`users/info`).
- **light_signup** (this doc) uses **Cognito** `client_credentials` from `.env` — a **different** token source. See also the **Authentication** section in the same skill for the exception pointer.

- Employee shell after password is set: [Harri employee navigation](../navigation/harri-employee-navigation.md) · [scenario routing](../scenario-routing.md) (Team Live + create-employee + password when applicable).
