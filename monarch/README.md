# Monarch

Members app for releasing, reacting to and selling files, with Standard, Premium and Diamond memberships, a server catalog, and an admin panel.

    backend/   API and admin panel (Node, Express, PostgreSQL). Deploy on pxxl.
    app/       Mobile app (Capacitor). GitHub Actions builds the APK.

## 1. Database (Aiven)
Create a PostgreSQL service. Copy its Service URI into DATABASE_URL. Tables are created on first start.

## 2. Backend (pxxl)
1. Deploy the `backend` folder (install `npm install`, start `npm start`).
2. Add every variable from `backend/.env.example` in pxxl. PUBLIC_URL is your pxxl address.
3. Attach a persistent volume and point UPLOAD_DIR at it, or uploaded files vanish on redeploy.
4. SMTP sends the sign-in codes (Brevo, Gmail app password, any SMTP provider).
5. PayFast: add merchant id, key and passphrase. Keep PAYFAST_SANDBOX=1 until you have tested, then set it to 0. PayFast covers Visa, Mastercard and Capitec Pay.
6. Admin panel: PUBLIC_URL/admin, sign in with ADMIN_KEY.

## 3. APK (GitHub)
1. Upload this whole folder to a new GitHub repository.
2. Settings, Secrets and variables, Actions, Variables: add API_URL with your pxxl address.
3. Actions tab, run "Build Monarch APK", download `monarch-apk` when it finishes.
This is a debug-signed APK, fine for installing and sharing. For Play Store you need a release keystore.

## Admin panel
- Files: upload, pick the membership each file belongs to, set a price (0 means members only).
- Members: add days, set tier, ban, reset device lock.
- Plans, Coupons, Announcements, Support replies, Payments.
- Servers: add or edit servers (Xray JSON or share link), tier, priority, network, enable or disable.
- Networks: the carrier or service groups that servers are matched to.
- App and info: update mode, note, maintenance banner, about text, support contact, latest app version, APK link, sha256, release notes. Every save raises the server list revision.

## Server API (same shapes as the SafeKeep contract)
- GET /api/v1/vpn/servers (member token). Returns revision, update_mode, note, servers, networks. Locked servers never include config.
- GET /api/v1/app/update. Returns version_code, version_name, required, apk_url, sha256, release_notes, size_bytes.

## Anti-abuse
Sign-up needs an email code. The device id and model are hashed with DEVICE_SALT and bound to the account: one account per device, and a locked account cannot sign in elsewhere until you reset it in Members. Limits: a factory reset changes the Android id, and someone calling the API directly can fake an id. Play Integrity is the next step if abuse appears.

## Notes
- Monarch lists and hands out server profiles. It does not tunnel traffic itself. A native engine (like your Xray app) must read the server API to connect.
- PayFast notifications are signature and amount checked. Before going live also confirm the ITN source IP and validate with PayFast's server.
- The crown icon resembles a well-known watch maker's trademark. Replace app/assets/icon-only.png before a public launch.
