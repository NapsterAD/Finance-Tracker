# Loop

A React Native and Expo prototype for tracking spending and upcoming payments in India. One TypeScript project targets Android, iOS, and web.

## Run locally

Use Node.js 24 and npm. From the repository root, run `npm ci`, then `npm run web`. Metro uses port 19000.

- `npm run demo` exports a single file at `dist/Loop.html`. Open it in a browser to try the app offline. The export replaces the contents of `dist`.
- `npm run android` builds a development client with JDK 17, the Android SDK and a connected device or emulator. Gradle needs access to Google Maven, Maven Central and the React Native artifact host `repo.reactnative.dev`.
- `npm run ios` builds a development client on macOS with Xcode and CocoaPods.
- After installing a development client, use `npm start -- --dev-client` to restart Metro.

## Try the demo

The walkthrough starts on 15 December 2026. Use fictional data only. Entries, reviews and reminders stay in memory until reload. The app does not access SMS, connect to banks, send device alerts or create backups.

1. Open **Autopay** and switch between **Subscriptions** and **Mandates**. The first shows expected charges and the second shows maximum authorised amounts.
2. From **Home**, tap **Netflix**, set a reminder and check **More → Reminders**.
3. In **Review**, merge the Swiggy pair and keep the BigBasket pair separate. Spending changes from ₹18,450 to ₹19,690.
4. Add a ₹59.25 expense. **Activity** should show ₹19,749.25. Tap a bank in **Accounts** to filter the list.
5. Use **More → Settings → Reset demo** to start over.

## Verify changes

Run `npm run typecheck` and `npm test` for type and ledger checks. Amounts in `src/ledger.ts` are integer paise. Refunds reduce spending. Payments to a credit card count toward cash outflow without counting the original purchase twice.

Run `npx expo export --platform all` to verify web and mobile JavaScript bundles. Native installation requires the platform builds above.

## Sprint 1 files

Download the [offline app demo](docs/demo/Loop.html) and open it in a browser, or browse the [screenshots](docs/demo/screens). The [design kit](docs/design) includes the [Figma prototype](docs/design/Loop.fig), a local Figma plugin, the original HTML walkthrough, four design boards and font and icon licenses.
