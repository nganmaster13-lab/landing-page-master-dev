import type { AppDocumentPage, LegalDocument } from '../types';

const contactEmail = 'nganmaster13@gmail.com';
const legalLinkClass = 'text-ink underline underline-offset-4 hover:text-accent';

const privacyDocument: LegalDocument = {
  company: 'Potto',
  contactEmail,
  lastUpdated: "December 7, 2026",
  introduction: (
    <>
      <p>What Potto collects, why, where it is stored, how long we keep it and how to delete it.</p>
      <p>This policy explains how Potto handles personal data when you use the Potto app and its services.</p>
      <p>Read it together with our <a href="/potto/terms/" className={legalLinkClass}>Terms of Use</a>.</p>
    </>
  ),
  sections: [
    {
      id: "summary",
      title: "The Short Version",
      content: (
        <>
          <ul className="list-disc space-y-2 pl-5">
          <li>We collect only what the features need. No ads, and we never sell your data.</li>
          <li>No analytics, advertising or tracking SDKs are built into the app.</li>
          <li>Menu, meal and fridge photos are deleted automatically after 7 days.</li>
          <li>Your location is used for one nearby search and is not stored.</li>
          <li>Deleting your account in the app erases your data immediately.</li>
          </ul>
        </>
      ),
    },
    {
      id: "collect",
      title: "Data We Collect",
      content: (
        <>
          <p><strong>Account:</strong> email address, display name and password. Passwords are stored only as a salted one-way hash. If you ask to reset your password, we email you a one-time code and store only a hash of it.</p>
          <p><strong>Health & preference profile:</strong> age or date of birth, sex, height, weight, goal, activity level, calorie and macro targets, dietary preferences, allergies, disliked foods, household size, weekly budget, currency and language. This is health-related information; you choose what to provide and can change it at any time.</p>
          <p><strong>What you do in the app:</strong> meal plans, calorie diary entries, kitchen pantry items, favorites, menus you scan and the dishes read from them, questions you ask in the menu chat, and group meal sessions.</p>
          <p><strong>Photos:</strong> pictures of menus, meals or fridge contents that you choose to take or pick from your library. The app asks for camera and photo-library access only when you use these features.</p>
          <p><strong>Location:</strong> only when you tap “Find restaurants near me” and allow location access while using the app.</p>
          <p><strong>Technical data:</strong> IP address and device type linked to your sign-in session, and failed sign-in counts used to block password guessing.</p>
        </>
      ),
    },
    {
      id: "use",
      title: "How We Use It",
      content: (
        <>
          <p>We use your data only to run Potto for you:</p>
          <ul className="list-disc space-y-2 pl-5">
          <li>to calculate targets and plan meals that fit them;</li>
          <li>to score menu dishes and warn about your allergens;</li>
          <li>to suggest recipes from your ingredients and adjust your day with Autopilot;</li>
          <li>to keep your diary and plans in sync across devices;</li>
          <li>to secure your account and enforce fair-use limits.</li>
          </ul>
          <p>We do not sell your data, show ads, build advertising profiles, or use your data to train AI models.</p>
        </>
      ),
    },
    {
      id: "ai",
      title: "AI Processing",
      content: (
        <>
          <p>When you scan a menu, analyse a photo or ask the menu chat a question, the photo or text — together with the relevant parts of your profile, such as targets and allergies — is processed by AI models running on Cloudflare Workers AI. Cloudflare processes it on our behalf as a service provider. It is not sent to any other AI company.</p>
        </>
      ),
    },
    {
      id: "location",
      title: "Location",
      content: (
        <>
          <p>Your coordinates are sent to our server, which asks OpenStreetMap’s Overpass service for restaurants around that point. We save the list of restaurants found for an area, not your position. You can turn location access off at any time in your device settings and still use every other feature.</p>
        </>
      ),
    },
    {
      id: "group",
      title: "Other People’s Information",
      content: (
        <>
          <p>In Group Meal Match you may enter friends’ names, budgets, dietary preferences and allergies. This is stored in your account, visible only to you, and deleted when you delete the session or your account. Please enter it only with their agreement.</p>
        </>
      ),
    },
    {
      id: "services",
      title: "Service Providers",
      content: (
        <>
          <div className="max-w-full overflow-x-auto" tabIndex={0} role="region" aria-labelledby="services-title">
          <table className="w-full min-w-[30rem] border-collapse text-left text-sm">
          <thead>
          <tr><th scope="col" className="border-b border-line p-2 font-medium text-ink">Service</th><th scope="col" className="border-b border-line p-2 font-medium text-ink">What it does</th><th scope="col" className="border-b border-line p-2 font-medium text-ink">What it receives</th></tr>
          </thead>
          <tbody>
          <tr><td className="border-b border-line p-2 align-top">Cloudflare (Workers, D1, R2, Workers AI)</td><td className="border-b border-line p-2 align-top">Runs our server, database, photo storage and AI models</td><td className="border-b border-line p-2 align-top">All account and app data described above</td></tr>
          <tr><td className="border-b border-line p-2 align-top">Mailjet</td><td className="border-b border-line p-2 align-top">Sends password reset emails</td><td className="border-b border-line p-2 align-top">Your email address, language and the reset code — only when you ask to reset your password</td></tr>
          <tr><td className="border-b border-line p-2 align-top">OpenStreetMap Overpass</td><td className="border-b border-line p-2 align-top">Finds restaurants near you</td><td className="border-b border-line p-2 align-top">Approximate search area (coordinates and radius), sent by our server</td></tr>
          <tr><td className="border-b border-line p-2 align-top">Open Food Facts</td><td className="border-b border-line p-2 align-top">Suggests ingredient names as you type</td><td className="border-b border-line p-2 align-top">The text you type and your IP address</td></tr>
          <tr><td className="border-b border-line p-2 align-top">TheMealDB</td><td className="border-b border-line p-2 align-top">Recipe details and ingredient pictures</td><td className="border-b border-line p-2 align-top">Recipe or ingredient names and your IP address</td></tr>
          <tr><td className="border-b border-line p-2 align-top">ExchangeRate-API</td><td className="border-b border-line p-2 align-top">Converts prices into your currency</td><td className="border-b border-line p-2 align-top">Only your IP address (no personal data)</td></tr>
          <tr><td className="border-b border-line p-2 align-top">Apple App Store, Google Play</td><td className="border-b border-line p-2 align-top">Distribute the app</td><td className="border-b border-line p-2 align-top">Governed by their own privacy policies</td></tr>
          </tbody>
          </table>
          </div>
        </>
      ),
    },
    {
      id: "storage",
      title: "Where Data Is Stored",
      content: (
        <>
          <p>Account and app data are stored in Cloudflare D1, a database whose primary copy is in the Asia-Pacific region, and photos in Cloudflare R2. All traffic uses encrypted HTTPS connections. Your data may be processed in other countries where Cloudflare operates.</p>
        </>
      ),
    },
    {
      id: "retention",
      title: "How Long We Keep It",
      content: (
        <>
          <ul className="list-disc space-y-2 pl-5">
          <li>Account, profile, diary, plans, pantry, favorites and scanned menus: until you delete them or your account.</li>
          <li>Menu, meal and fridge photos: deleted automatically after 7 days.</li>
          <li>Password reset codes: expire after 15 minutes and are deleted within about a day.</li>
          <li>Sign-in sessions: up to 30 days, or until you sign out.</li>
          <li>Failed sign-in and AI usage counters: about 2 days.</li>
          <li>Server error logs kept by Cloudflare for troubleshooting: a few days.</li>
          </ul>
        </>
      ),
    },
    {
      id: "rights",
      title: "Your Choices & Rights",
      content: (
        <>
          <p>You can view and edit your profile, diary, pantry and favorites in the app at any time.</p>
          <p><strong>Delete your account:</strong> Profile → Delete account. This permanently erases your account, profile, plans, diary, pantry, favorites, menus, group sessions and all uploaded photos straight away. It cannot be undone.</p>
          <p>Depending on where you live, you may also have the right to request a copy of your data, object to processing, or complain to a data protection authority. Email us and we will respond within 30 days.</p>
        </>
      ),
    },
    {
      id: "security",
      title: "Security",
      content: (
        <>
          <p>We use encrypted connections, hashed passwords, short-lived access tokens and sign-in throttling. No system is perfectly secure; if we learn of a breach affecting your data we will notify you as required by law.</p>
        </>
      ),
    },
    {
      id: "children",
      title: "Children",
      content: (
        <>
          <p>Potto is not intended for children under 13 and we do not knowingly collect their data. If you believe a child has created an account, contact us and we will delete it.</p>
        </>
      ),
    },
    {
      id: "changes",
      title: "Changes to This Policy",
      content: (
        <>
          <p>We will update this page when our practices change and show the new date at the top. For significant changes we will also tell you in the app.</p>
        </>
      ),
    },
    {
      id: "contact",
      title: "Contact",
      content: (
        <>
          <p>Questions or requests about your data? Contact the Potto team.</p>
          <a href={`mailto:${contactEmail}`} className={legalLinkClass}>nganmaster13@gmail.com</a>
        </>
      ),
    },
  ],
};

const termsDocument: LegalDocument = {
  company: 'Potto',
  contactEmail,
  lastUpdated: "December 6, 2026",
  introduction: (
    <>
      <p>The rules that apply when you use Potto to plan meals at home, read restaurant menus and choose where to eat.</p>
      <p>These Terms of Use are an agreement between you and Potto about your use of the Potto app and its services.</p>
      <p>By creating an account or using Potto, you accept these Terms and our <a href="/potto/policy/" className={legalLinkClass}>Privacy Policy</a>. If you do not agree, please do not use the service.</p>
    </>
  ),
  sections: [
    {
      id: "service",
      title: "About Potto",
      content: (
        <>
          <p>Potto helps you eat well at home and when eating out:</p>
          <ul className="list-disc space-y-2 pl-5">
          <li><strong>Plan</strong> — weekly meal plans fitted to your calorie and protein targets, budget and household, with a grocery list.</li>
          <li><strong>Eat out</strong> — read a restaurant menu from a photo or pasted text, score each dish for you, ask questions about the menu, find restaurants nearby and pick a place that suits a whole group.</li>
          <li><strong>Autopilot</strong> — when you eat out, adjust the rest of the day's plan to keep you on target.</li>
          <li><strong>Calories</strong> — a food diary, including logging a meal from a photo.</li>
          <li><strong>Fridge</strong> — keep a list of ingredients at home, scan your fridge and get recipes you can cook now.</li>
          </ul>
          <p>Potto is a planning and information tool. It is not a medical device and does not give medical or professional nutrition advice.</p>
        </>
      ),
    },
    {
      id: "eligibility",
      title: "Who Can Use Potto",
      content: (
        <>
          <p>You must be at least 13 years old. If you are under the age of majority where you live, use Potto only with permission from a parent or legal guardian.</p>
        </>
      ),
    },
    {
      id: "accounts",
      title: "Your Account",
      content: (
        <>
          <p>You sign in with an email address and password. Keep your password private; you are responsible for activity on your account. Tell us if you think someone else has accessed it.</p>
          <p>You can permanently delete your account at any time in the app: <strong>Profile → Delete account</strong>. Deletion happens immediately and cannot be undone — see the <a href="/potto/policy/" className={legalLinkClass}>Privacy Policy</a> for what is removed.</p>
        </>
      ),
    },
    {
      id: "ai",
      title: "AI Features",
      content: (
        <>
          <p>Reading menus, analysing meal and fridge photos, and the “Ask about this menu” chat use artificial intelligence. AI output can be wrong or incomplete: dish names can be misread, and calories, nutrients, ingredients and prices are estimates.</p>
          <p>To keep Potto free, AI features have daily limits per account (for example a set number of menu scans or chat questions per day). When a limit is reached the feature pauses until the next day, or falls back to a simpler estimate.</p>
        </>
      ),
    },
    {
      id: "allergies",
      title: "Food Safety & Allergies",
      content: (
        <>
          <p>Allergy warnings in Potto come from dish names, typical recipes and what the AI can read from a menu. Restaurants change recipes and cross-contamination is invisible to us, so Potto can never confirm that a dish is free of an allergen.</p>
          <p className="rounded-lg border border-line bg-paper-2 p-4 font-medium text-ink"><strong>If you have a food allergy, always confirm the ingredients with restaurant staff before ordering.</strong></p>
          <p>You are responsible for checking that food is safe for you and for anyone you cook or order for.</p>
        </>
      ),
    },
    {
      id: "estimates",
      title: "Nutrition, Prices & Restaurants",
      content: (
        <>
          <p>Calories, protein, carbohydrates, fat, portion sizes, meal costs and grocery prices are estimates; actual values depend on the restaurant, brand, quantity, cooking method, location and market prices.</p>
          <p>Nearby restaurants come from OpenStreetMap (© OpenStreetMap contributors, Open Database License) and may be out of date. Potto is not affiliated with the restaurants shown.</p>
        </>
      ),
    },
    {
      id: "group",
      title: "Group Meal Match",
      content: (
        <>
          <p>When you plan a group meal you may enter other people’s names, budgets, dietary preferences and allergies. Only enter information they are happy for you to share, and only use it to choose a place to eat together.</p>
        </>
      ),
    },
    {
      id: "uploads",
      title: "Photos & Content You Provide",
      content: (
        <>
          <p>Upload only photos of menus, meals or ingredients that you are allowed to use. Do not upload documents, photos of people, or anything unlawful or unrelated to food.</p>
          <p>You keep ownership of what you upload. You let us store and process it only to provide the feature you used.</p>
        </>
      ),
    },
    {
      id: "acceptable-use",
      title: "Acceptable Use",
      content: (
        <>
          <p>You agree not to misuse Potto, including attempts to:</p>
          <ul className="list-disc space-y-2 pl-5">
          <li>gain unauthorized access to accounts or systems;</li>
          <li>disrupt or overload the service, or get around usage limits;</li>
          <li>scrape or extract data with automated tools;</li>
          <li>upload unlawful or harmful content;</li>
          <li>copy, resell or reverse-engineer protected parts of the app.</li>
          </ul>
          <p>We may suspend accounts that break these rules.</p>
        </>
      ),
    },
    {
      id: "paid",
      title: "Price",
      content: (
        <>
          <p>Potto is currently free. If paid plans are introduced, the price, billing period and renewal terms will be shown before you buy, and purchases made through an app store follow that store’s billing and refund rules.</p>
        </>
      ),
    },
    {
      id: "third-party",
      title: "Third-Party Services",
      content: (
        <>
          <p>Potto runs on Cloudflare and uses OpenStreetMap, Open Food Facts, TheMealDB and ExchangeRate-API, and is distributed through the Apple App Store and Google Play. These providers have their own terms. See the <a href="/potto/policy/#services" className={legalLinkClass}>Privacy Policy</a> for what each one receives.</p>
        </>
      ),
    },
    {
      id: "ip",
      title: "Intellectual Property",
      content: (
        <>
          <p>The Potto name, design, software and original content are protected by intellectual-property laws. Using the app does not give you ownership of them.</p>
        </>
      ),
    },
    {
      id: "availability",
      title: "Service Availability",
      content: (
        <>
          <p>We aim to keep Potto available and reliable but cannot guarantee uninterrupted access. Features may change, be limited or be unavailable during maintenance, outages of providers we rely on, or product updates.</p>
        </>
      ),
    },
    {
      id: "liability",
      title: "Limitation of Liability",
      content: (
        <>
          <p>To the maximum extent allowed by law, Potto is not responsible for losses arising from reliance on automated suggestions, allergy warnings, nutrition or price estimates, menu readings, restaurant information or service interruptions. Nothing in these Terms limits consumer rights that cannot be waived by law.</p>
        </>
      ),
    },
    {
      id: "changes",
      title: "Changes to These Terms",
      content: (
        <>
          <p>We may update these Terms when the app or the law changes. The date at the top shows the latest revision. Continuing to use Potto after an update means the revised Terms apply.</p>
        </>
      ),
    },
    {
      id: "contact",
      title: "Contact",
      content: (
        <>
          <p>Questions about these Terms? Contact the Potto team.</p>
          <a href={`mailto:${contactEmail}`} className={legalLinkClass}>nganmaster13@gmail.com</a>
        </>
      ),
    },
  ],
};

const overviewDocument: LegalDocument = {
  company: 'Potto',
  contactEmail,
  lastUpdated: "December 6, 2026",
  introduction: (
    <>
      <p>Terms of Use, Privacy Policy and Support for the Potto app.</p>
      <ul className="space-y-4">
      <li><a href="/potto/terms/" className={legalLinkClass}>Terms of Use</a>
      <p className="text-base text-muted">Rules for using Potto, AI features and allergy safety.</p></li>
      <li><a href="/potto/policy/" className={legalLinkClass}>Privacy Policy</a>
      <p className="text-base text-muted">What we collect, how long we keep it and how to delete it.</p></li>
      <li><a href="/potto/support/" className={legalLinkClass}>Support</a>
      <p className="text-base text-muted">Contact the Potto team.</p></li>
      </ul>
    </>
  ),
  sections: [],
};

const supportDocument: LegalDocument = {
  company: 'Potto',
  contactEmail,
  introduction: (
    <>
      <p>Help with the Potto app and your account.</p>
    </>
  ),
  sections: [
    {
      id: "contact",
      title: "Contact Potto",
      content: (
        <>
          <p>Email the Potto team for help with the app or questions about your account.</p>
          <a href={`mailto:${contactEmail}`} className={legalLinkClass}>nganmaster13@gmail.com</a>
        </>
      ),
    },
    {
      id: "account-deletion",
      title: "Account deletion",
      content: (
        <>
          <p>In the app, go to <strong>Profile → Delete account</strong>. See <a href="/potto/policy/#rights" className={legalLinkClass}>Your Choices &amp; Rights</a> for what is deleted.</p>
        </>
      ),
    },
  ],
};

export const pottoPages: AppDocumentPage[] = [
  {
    route: "/potto",
    label: "Overview",
    title: "Legal",
    document: overviewDocument,
  },
  {
    route: "/potto/policy",
    label: "Privacy",
    title: "Privacy Policy",
    document: privacyDocument,
  },
  {
    route: "/potto/terms",
    label: "Terms",
    title: "Terms of Use",
    document: termsDocument,
  },
  {
    route: "/potto/support",
    label: "Support",
    title: "Support",
    document: supportDocument,
  },
];
