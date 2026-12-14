import type { StoredAppDocumentPage, StoredAppLegalGroup, StoredLegalDocument } from '../../types';

const contactEmail = 'nganmaster13@gmail.com';

const privacyDocument: StoredLegalDocument = {
  company: 'Potto',
  contactEmail,
  lastUpdated: 'December 7, 2026',
  introduction: `What Potto collects, why, where it is stored, how long we keep it and how to delete it.

This policy explains how Potto handles personal data when you use the Potto app and its services.

Read it together with our [Terms of Use](/potto/terms/).`,
  sections: [
    {
      id: 'summary',
      title: 'The Short Version',
      content: `- We collect only what the features need. No ads, and we never sell your data.
- No analytics, advertising or tracking SDKs are built into the app.
- Menu, meal and fridge photos are deleted automatically after 7 days.
- Your location is used for one nearby search and is not stored.
- Deleting your account in the app erases your data immediately.`,
    },
    {
      id: 'collect',
      title: 'Data We Collect',
      content: `**Account:** email address, display name and password. Passwords are stored only as a salted one-way hash. If you ask to reset your password, we email you a one-time code and store only a hash of it.

**Health & preference profile:** age or date of birth, sex, height, weight, goal, activity level, calorie and macro targets, dietary preferences, allergies, disliked foods, household size, weekly budget, currency and language. This is health-related information; you choose what to provide and can change it at any time.

**What you do in the app:** meal plans, calorie diary entries, kitchen pantry items, favorites, menus you scan and the dishes read from them, questions you ask in the menu chat, and group meal sessions.

**Photos:** pictures of menus, meals or fridge contents that you choose to take or pick from your library. The app asks for camera and photo-library access only when you use these features.

**Location:** only when you tap “Find restaurants near me” and allow location access while using the app.

**Technical data:** IP address and device type linked to your sign-in session, and failed sign-in counts used to block password guessing.`,
    },
    {
      id: 'use',
      title: 'How We Use It',
      content: `We use your data only to run Potto for you:

- to calculate targets and plan meals that fit them;
- to score menu dishes and warn about your allergens;
- to suggest recipes from your ingredients and adjust your day with Autopilot;
- to keep your diary and plans in sync across devices;
- to secure your account and enforce fair-use limits.

We do not sell your data, show ads, build advertising profiles, or use your data to train AI models.`,
    },
    {
      id: 'ai',
      title: 'AI Processing',
      content:
        'When you scan a menu, analyse a photo or ask the menu chat a question, the photo or text — together with the relevant parts of your profile, such as targets and allergies — is processed by AI models running on Cloudflare Workers AI. Cloudflare processes it on our behalf as a service provider. It is not sent to any other AI company.',
    },
    {
      id: 'location',
      title: 'Location',
      content:
        'Your coordinates are sent to our server, which asks OpenStreetMap’s Overpass service for restaurants around that point. We save the list of restaurants found for an area, not your position. You can turn location access off at any time in your device settings and still use every other feature.',
    },
    {
      id: 'group',
      title: 'Other People’s Information',
      content:
        'In Group Meal Match you may enter friends’ names, budgets, dietary preferences and allergies. This is stored in your account, visible only to you, and deleted when you delete the session or your account. Please enter it only with their agreement.',
    },
    {
      id: 'services',
      title: 'Service Providers',
      content: `| Service | What it does | What it receives |
| --- | --- | --- |
| Cloudflare (Workers, D1, R2, Workers AI) | Runs our server, database, photo storage and AI models | All account and app data described above |
| Mailjet | Sends password reset emails | Your email address, language and the reset code — only when you ask to reset your password |
| OpenStreetMap Overpass | Finds restaurants near you | Approximate search area (coordinates and radius), sent by our server |
| Open Food Facts | Suggests ingredient names as you type | The text you type and your IP address |
| TheMealDB | Recipe details and ingredient pictures | Recipe or ingredient names and your IP address |
| ExchangeRate-API | Converts prices into your currency | Only your IP address (no personal data) |
| Apple App Store, Google Play | Distribute the app | Governed by their own privacy policies |`,
    },
    {
      id: 'storage',
      title: 'Where Data Is Stored',
      content:
        'Account and app data are stored in Cloudflare D1, a database whose primary copy is in the Asia-Pacific region, and photos in Cloudflare R2. All traffic uses encrypted HTTPS connections. Your data may be processed in other countries where Cloudflare operates.',
    },
    {
      id: 'retention',
      title: 'How Long We Keep It',
      content: `- Account, profile, diary, plans, pantry, favorites and scanned menus: until you delete them or your account.
- Menu, meal and fridge photos: deleted automatically after 7 days.
- Password reset codes: expire after 15 minutes and are deleted within about a day.
- Sign-in sessions: up to 30 days, or until you sign out.
- Failed sign-in and AI usage counters: about 2 days.
- Server error logs kept by Cloudflare for troubleshooting: a few days.`,
    },
    {
      id: 'rights',
      title: 'Your Choices & Rights',
      content: `You can view and edit your profile, diary, pantry and favorites in the app at any time.

**Delete your account:** Profile → Delete account. This permanently erases your account, profile, plans, diary, pantry, favorites, menus, group sessions and all uploaded photos straight away. It cannot be undone.

Depending on where you live, you may also have the right to request a copy of your data, object to processing, or complain to a data protection authority. Email us and we will respond within 30 days.`,
    },
    {
      id: 'security',
      title: 'Security',
      content:
        'We use encrypted connections, hashed passwords, short-lived access tokens and sign-in throttling. No system is perfectly secure; if we learn of a breach affecting your data we will notify you as required by law.',
    },
    {
      id: 'children',
      title: 'Children',
      content:
        'Potto is not intended for children under 13 and we do not knowingly collect their data. If you believe a child has created an account, contact us and we will delete it.',
    },
    {
      id: 'changes',
      title: 'Changes to This Policy',
      content:
        'We will update this page when our practices change and show the new date at the top. For significant changes we will also tell you in the app.',
    },
    {
      id: 'contact',
      title: 'Contact',
      content: `Questions or requests about your data? Contact the Potto team.

[${contactEmail}](mailto:${contactEmail})`,
    },
  ],
};

const termsDocument: StoredLegalDocument = {
  company: 'Potto',
  contactEmail,
  lastUpdated: 'December 6, 2026',
  introduction: `The rules that apply when you use Potto to plan meals at home, read restaurant menus and choose where to eat.

These Terms of Use are an agreement between you and Potto about your use of the Potto app and its services.

By creating an account or using Potto, you accept these Terms and our [Privacy Policy](/potto/policy/). If you do not agree, please do not use the service.`,
  sections: [
    {
      id: 'service',
      title: 'About Potto',
      content: `Potto helps you eat well at home and when eating out:

- **Plan** — weekly meal plans fitted to your calorie and protein targets, budget and household, with a grocery list.
- **Eat out** — read a restaurant menu from a photo or pasted text, score each dish for you, ask questions about the menu, find restaurants nearby and pick a place that suits a whole group.
- **Autopilot** — when you eat out, adjust the rest of the day's plan to keep you on target.
- **Calories** — a food diary, including logging a meal from a photo.
- **Fridge** — keep a list of ingredients at home, scan your fridge and get recipes you can cook now.

Potto is a planning and information tool. It is not a medical device and does not give medical or professional nutrition advice.`,
    },
    {
      id: 'eligibility',
      title: 'Who Can Use Potto',
      content:
        'You must be at least 13 years old. If you are under the age of majority where you live, use Potto only with permission from a parent or legal guardian.',
    },
    {
      id: 'accounts',
      title: 'Your Account',
      content: `You sign in with an email address and password. Keep your password private; you are responsible for activity on your account. Tell us if you think someone else has accessed it.

You can permanently delete your account at any time in the app: **Profile → Delete account**. Deletion happens immediately and cannot be undone — see the [Privacy Policy](/potto/policy/) for what is removed.`,
    },
    {
      id: 'ai',
      title: 'AI Features',
      content: `Reading menus, analysing meal and fridge photos, and the “Ask about this menu” chat use artificial intelligence. AI output can be wrong or incomplete: dish names can be misread, and calories, nutrients, ingredients and prices are estimates.

To keep Potto free, AI features have daily limits per account (for example a set number of menu scans or chat questions per day). When a limit is reached the feature pauses until the next day, or falls back to a simpler estimate.`,
    },
    {
      id: 'allergies',
      title: 'Food Safety & Allergies',
      content: `Allergy warnings in Potto come from dish names, typical recipes and what the AI can read from a menu. Restaurants change recipes and cross-contamination is invisible to us, so Potto can never confirm that a dish is free of an allergen.

> **If you have a food allergy, always confirm the ingredients with restaurant staff before ordering.**

You are responsible for checking that food is safe for you and for anyone you cook or order for.`,
    },
    {
      id: 'estimates',
      title: 'Nutrition, Prices & Restaurants',
      content: `Calories, protein, carbohydrates, fat, portion sizes, meal costs and grocery prices are estimates; actual values depend on the restaurant, brand, quantity, cooking method, location and market prices.

Nearby restaurants come from OpenStreetMap (© OpenStreetMap contributors, Open Database License) and may be out of date. Potto is not affiliated with the restaurants shown.`,
    },
    {
      id: 'group',
      title: 'Group Meal Match',
      content:
        'When you plan a group meal you may enter other people’s names, budgets, dietary preferences and allergies. Only enter information they are happy for you to share, and only use it to choose a place to eat together.',
    },
    {
      id: 'uploads',
      title: 'Photos & Content You Provide',
      content: `Upload only photos of menus, meals or ingredients that you are allowed to use. Do not upload documents, photos of people, or anything unlawful or unrelated to food.

You keep ownership of what you upload. You let us store and process it only to provide the feature you used.`,
    },
    {
      id: 'acceptable-use',
      title: 'Acceptable Use',
      content: `You agree not to misuse Potto, including attempts to:

- gain unauthorized access to accounts or systems;
- disrupt or overload the service, or get around usage limits;
- scrape or extract data with automated tools;
- upload unlawful or harmful content;
- copy, resell or reverse-engineer protected parts of the app.

We may suspend accounts that break these rules.`,
    },
    {
      id: 'paid',
      title: 'Price',
      content:
        'Potto is currently free. If paid plans are introduced, the price, billing period and renewal terms will be shown before you buy, and purchases made through an app store follow that store’s billing and refund rules.',
    },
    {
      id: 'third-party',
      title: 'Third-Party Services',
      content:
        'Potto runs on Cloudflare and uses OpenStreetMap, Open Food Facts, TheMealDB and ExchangeRate-API, and is distributed through the Apple App Store and Google Play. These providers have their own terms. See the [Privacy Policy](/potto/policy/#services) for what each one receives.',
    },
    {
      id: 'ip',
      title: 'Intellectual Property',
      content:
        'The Potto name, design, software and original content are protected by intellectual-property laws. Using the app does not give you ownership of them.',
    },
    {
      id: 'availability',
      title: 'Service Availability',
      content:
        'We aim to keep Potto available and reliable but cannot guarantee uninterrupted access. Features may change, be limited or be unavailable during maintenance, outages of providers we rely on, or product updates.',
    },
    {
      id: 'liability',
      title: 'Limitation of Liability',
      content:
        'To the maximum extent allowed by law, Potto is not responsible for losses arising from reliance on automated suggestions, allergy warnings, nutrition or price estimates, menu readings, restaurant information or service interruptions. Nothing in these Terms limits consumer rights that cannot be waived by law.',
    },
    {
      id: 'changes',
      title: 'Changes to These Terms',
      content:
        'We may update these Terms when the app or the law changes. The date at the top shows the latest revision. Continuing to use Potto after an update means the revised Terms apply.',
    },
    {
      id: 'contact',
      title: 'Contact',
      content: `Questions about these Terms? Contact the Potto team.

[${contactEmail}](mailto:${contactEmail})`,
    },
  ],
};

const overviewDocument: StoredLegalDocument = {
  company: 'Potto',
  contactEmail,
  lastUpdated: 'December 6, 2026',
  introduction: `Terms of Use, Privacy Policy and Support for the Potto app.

- [Terms of Use](/potto/terms/) — Rules for using Potto, AI features and allergy safety.
- [Privacy Policy](/potto/policy/) — What we collect, how long we keep it and how to delete it.
- [Support](/potto/support/) — Contact the Potto team.`,
  sections: [],
};

const supportDocument: StoredLegalDocument = {
  company: 'Potto',
  contactEmail,
  introduction: 'Help with the Potto app and your account.',
  sections: [
    {
      id: 'contact',
      title: 'Contact Potto',
      content: `Email the Potto team for help with the app or questions about your account.

[${contactEmail}](mailto:${contactEmail})`,
    },
    {
      id: 'account-deletion',
      title: 'Account deletion',
      content:
        'In the app, go to **Profile → Delete account**. See [Your Choices & Rights](/potto/policy/#rights) for what is deleted.',
    },
  ],
};

export const pottoPages: StoredAppDocumentPage[] = [
  {
    id: 'overview',
    route: '/potto',
    label: 'Overview',
    title: 'Legal',
    hideInDirectory: true,
    document: overviewDocument,
  },
  {
    id: 'policy',
    route: '/potto/policy',
    label: 'Privacy',
    title: 'Privacy Policy',
    document: privacyDocument,
  },
  {
    id: 'terms',
    route: '/potto/terms',
    label: 'Terms',
    title: 'Terms of Use',
    document: termsDocument,
  },
  {
    id: 'support',
    route: '/potto/support',
    label: 'Support',
    title: 'Support',
    document: supportDocument,
  },
];

export const pottoLegalGroup: StoredAppLegalGroup = {
  id: 'potto',
  appId: 'potto',
  appName: 'Potto',
  slug: 'potto',
  order: 3,
  published: true,
  pages: pottoPages,
};
