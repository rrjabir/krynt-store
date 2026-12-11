# KRYNT WhatsApp bot — setup guide

The bot is already live at `https://www.thekrynt.me/api/whatsapp`. It only starts
answering once you connect it to Meta (Facebook) and add 5 settings in Netlify.

**You never have to paste these keys into the chat — enter them directly in Netlify.**

---

## Part 1 — Create the Meta app (≈10 min)

1. Go to **developers.facebook.com** and log in with your Facebook account.
   If asked, register as a developer (free).
2. **My Apps → Create App**.
   - Use case: **"Connect with customers through WhatsApp"**
     (if you don't see it: choose *Other* → app type *Business*).
   - App name: `KRYNT Bot`. Create (or pick) a **Business portfolio** called *KRYNT*.
3. In the app, open **WhatsApp → API Setup**. Meta gives you a free **test number**. Note down:
   - **Phone number ID** (a long number, *not* the phone number itself)
   - **Temporary access token** (click *Generate* — it lasts 24 hours, fine for testing)
4. On the same page, under **To**, add and verify:
   - the phone you'll test with (it can message the test number)
   - your **personal admin number** (the one that will control the bot)
5. **App settings → Basic → App secret → Show**. Note it down.

## Part 2 — Add the settings in Netlify (≈3 min)

Open **app.netlify.com → thekrynt → Site configuration → Environment variables → Add a variable**
and add these five (scope: *All*, same value for all contexts):

| Key | Value |
|---|---|
| `WHATSAPP_TOKEN` | the access token from Meta |
| `WHATSAPP_PHONE_NUMBER_ID` | the Phone number ID from Meta |
| `WHATSAPP_APP_SECRET` | the App secret from Meta |
| `WHATSAPP_VERIFY_TOKEN` | a long random word you make up (keep it private) — e.g. run `node -e "console.log(crypto.randomUUID())"` |
| `ADMIN_NUMBERS` | your personal WhatsApp, country code + number, digits only — e.g. `8801712345678` (several: separate with commas) |

Then **Deploys → Trigger deploy → Deploy site** (or ask Claude to redeploy) so the bot picks them up.

## Part 3 — Connect the webhook (≈2 min)

Back in Meta: **WhatsApp → Configuration → Webhook → Edit**
- Callback URL: `https://www.thekrynt.me/api/whatsapp`
- Verify token: the same word you set as `WHATSAPP_VERIFY_TOKEN`
- Click **Verify and save**.
- Under **Webhook fields**, click **Manage** and **subscribe to `messages`**.

## Part 4 — Test it

From your test phone, send **"hi"** to Meta's test number. You should get the KRYNT welcome
message with three buttons. Try `dam koto?`, `size`, `delivery kobe?`.

From your admin phone, send **`help`** to the test number to see the admin commands.

---

## Going live with your real number (01410693161)

Do this once testing works:

1. **Permanent token:** Meta Business settings → *Users → System users* → add a system user (Admin) →
   *Assign assets* (your app + WhatsApp account, full control) → *Generate token* with
   `whatsapp_business_messaging` and `whatsapp_business_management`, expiry *Never*.
   Replace `WHATSAPP_TOKEN` in Netlify with it.
2. **Add your number:** WhatsApp → API Setup → *Add phone number*, enter display name "KRYNT",
   verify by SMS/call. ⚠️ A number connected to the API normally **can't be used in the
   WhatsApp / WhatsApp Business phone app at the same time** — you'll manage chats through the bot's
   admin commands from your personal number. (If Meta offers "use the WhatsApp Business app and
   API together" during sign-up, you can keep the app.)
3. Replace `WHATSAPP_PHONE_NUMBER_ID` in Netlify with the new number's Phone number ID and redeploy.
4. Add a payment method in Meta if asked (replying to customers who message you first is
   generally free; Meta's pricing page has current rates).
5. Optional: **Business verification** (Business settings → Security centre) raises your limits.

---

## Day-to-day: admin commands (send from your personal number)

| Command | What it does |
|---|---|
| `orders` | list open orders |
| `order KR-1234` | show one order |
| `confirm KR-1234` | payment checked → tells the customer it's confirmed |
| `shipped KR-1234` | tells the customer it's on the way |
| `cancel KR-1234 reason` | cancels and tells the customer |
| `reply KR-1234 message` | sends your message to that customer (bot pauses 2 h for that chat) |
| `reply 8801XXXXXXXXX message` | message any customer who wrote in the last 24 h |
| `bot 8801XXXXXXXXX` | turn auto-replies back on for a chat |
| `help` | show this list |

You'll get alerts for: new orders, submitted Transaction IDs, and customers the bot couldn't help.
WhatsApp only delivers these alerts if your admin number has messaged the bot in the last 24 hours —
send `orders` once each morning to keep them coming.

## Changing what the bot says

Prices, stock, delivery charges, delivery times, size chart, reply hours and the **bKash / Nagad
numbers** all come from `krynt-site/js/config.js` — the same file the website uses.
Message wording lives in `netlify/lib/bot.mjs`. Test changes with `npm run test-bot`.
