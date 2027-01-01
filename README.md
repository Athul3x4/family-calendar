# Family Calendar

A simple shared calendar for Acha, Amma, Ardra and Milan. It installs on the phone like an app and opens offline.
It uses the same Firebase project and the same `members` list as the shopping list app.

The **Shopping** tab shows the same lists as the shopping app: a change in one appears in the other.
The **Food** tab shows one lunch a day with its recipe. The plan is the list in `food.js`, the recipes are in `recipes.js` under the same dish name, and the shopping list of each dish is in `groceries.js`.

## Set up (once)

1. **Firebase console → Firestore Database → Rules:** replace everything with the contents of `firestore.rules`, then **Publish**.
   The file also holds the shopping list's rules, so that app keeps working.
2. **Firestore Database → Data → `members`:** check that the four Gmail addresses are there, with `name` set to `Acha`, `Amma`, `Ardra` and `Milan`.
   Document IDs are the addresses in lower case, dots exactly as in the Google account.
3. **GitHub → this repository → Settings → Pages:** Deploy from a branch → `main` → `/ (root)` → Save.

Do not put Gmail addresses in this public repository.

## Turn on notifications (once)

Around 6 pm, GitHub sends each phone the next day's events. It needs one secret:

1. **Firebase console → Project settings → Service accounts → Generate new private key.** A `.json` file downloads.
2. **GitHub → this repository → Settings → Secrets and variables → Actions → New repository secret.**
   Name `FIREBASE_SERVICE_ACCOUNT`, value: the whole content of that file. Then delete the file.
   This key opens the whole Firebase project: never put it in a file here, a chat or an email.
3. **Actions → Reminders → Run workflow.** The first run prepares the notifications.
4. On each phone, open the installed app → tap your name → **Turn on notifications**.
5. Run the workflow once more: both phones should get a notification.

GitHub can start scheduled jobs late, sometimes by an hour or more. It also pauses them in public repositories
without activity for 60 days; the job renews itself, but if GitHub emails you about it, press **Enable workflow** under Actions.

## Install on a phone

- **iPhone:** open the link in Safari → Share → Add to Home Screen.
- **Android:** open the link in Chrome → menu → Add to Home screen / Install app.
