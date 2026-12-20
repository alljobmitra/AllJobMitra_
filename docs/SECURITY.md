# Security

## Authentication and authorization

- Credentials and OAuth sessions are server validated.
- JWT permissions are refreshed from database roles and permissions.
- Suspended, restricted, deactivated and deleted accounts are rejected.
- Administrative APIs require explicit permissions and server-side database status checks.
- Only the super-admin role can assign privileged roles.
- Sensitive mutations require origin validation through the proxy and explicit reasons where implemented.

## Data protection

- Identity documents use private storage keys and must not be public URLs.
- Passwords are hashed; OTPs and reset tokens are hashed before persistence.
- Administrative APIs mask or omit unnecessary personal identifiers.
- Private authenticated routes and administrative routes are excluded from public indexing.

## Provider configuration

Razorpay webhooks require signature validation and replay-safe event handling. Pusher, SMTP, storage, email and map credentials must be server-only except explicitly public provider keys.

## Remaining security work

Distributed rate limiting, MFA, provider-backed identity checks, private document delivery, CSP nonce support and production dependency monitoring require provider/configuration work.
