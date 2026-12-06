import type { AppDocumentPage, LegalDocument } from '../types';

const contactEmail = 'nnganmaster13@gmail.com';
const privacyRoute = '/star-finder/policy';
const linkClass = 'text-ink underline underline-offset-4 hover:text-accent';
const emailLink = <a href={`mailto:${contactEmail}`} className={linkClass}>{contactEmail}</a>;
const privacyLink = <a href={privacyRoute} className={linkClass}>Privacy Policy</a>;

const policyDocument: LegalDocument = {
  company: 'Master Dev',
  contactEmail,
  effectiveDate: "December 6, 2026",
  introduction: "Star Finder (\"the app\") is a sky atlas, augmented-reality planetarium and observation planner developed by Master Dev (\"we\", \"us\"). This policy explains what information the app uses, where it is kept, and what leaves your device.",
  sections: [
    {
      id: "summary",
      title: "Summary.",
      content: "Star Finder has no accounts, no advertising, no analytics and no tracking. Your location, journal, saved objects and settings are stored only on your device. We do not collect, sell or share personal information.",
    },
    {
      id: "information-stored-on-your-device",
      title: "1. Information stored on your device",
      content: (
        <>
          <p>The app keeps the following on your device, in the app's private storage:</p>
          <ul className="list-disc space-y-2 pl-5">
            <li><strong>Observing sites.</strong> Your home site and the second site used by Shared Sky: place name, latitude, longitude and time zone. A site comes from a city you pick, coordinates you type, or your device's location if you choose it.</li>
            <li><strong>Observation journal.</strong> Each entry you record: the object, site, date and time, whether you saw it, and any notes you write.</li>
            <li><strong>Saved objects and settings.</strong> Favourites, language, red light mode, ambient sound, onboarding and sky-tour progress, and how many times the app has been opened (used only to decide when to offer a rating prompt).</li>
            <li><strong>Cached public data.</strong> Satellite and ISS orbital elements, so the sky can still show them offline, and gallery images you have viewed.</li>
          </ul>
          <p>This information is never sent to us or to anyone else, and we cannot see it. It leaves the app only when you share it yourself: <strong>Copy plan</strong> in Shared Sky puts the plan's place names and times on your clipboard.</p>
        </>
      ),
    },
    {
      id: "device-permissions",
      title: "2. Device permissions",
      content: (
        <>
          <ul className="list-disc space-y-2 pl-5">
            <li><strong>Location (while using the app).</strong> Used to calculate the sky above you, rise and set times, and where to point the phone. The position is processed on the device and is not transmitted. If you decline, you can still choose a city or enter coordinates.</li>
            <li><strong>Camera.</strong> Used only to show the live picture of the rear camera behind the star chart in the AR sky. Frames are shown on screen and immediately discarded; the app takes no photos or video and stores or sends no images. If you decline, the sky is drawn without the camera.</li>
            <li><strong>Motion sensors and compass.</strong> Used to follow where the phone points. Sensor readings stay on the device.</li>
          </ul>
          <p>You can change these permissions at any time in your device's settings.</p>
        </>
      ),
    },
    {
      id: "network-requests",
      title: "3. Network requests",
      content: (
        <>
          <p>Some features download public astronomy data. These requests contain no personal information, no location and no device identifier:</p>
          <ul className="list-disc space-y-2 pl-5">
            <li><strong>NASA HEASARC:</strong> measured data for a star you open (brightness, parallax, colour), requested by its Hipparcos catalogue number.</li>
            <li><strong>Star Finder content service</strong> (our server, hosted on Cloudflare): the gallery lists, requested by collection name, and star details when the sources above have none, requested by Hipparcos number.</li>
            <li><strong>CelesTrak:</strong> orbital elements for the ISS and the satellites shown in the sky.</li>
            <li><strong>Where the ISS at? (wheretheiss.at):</strong> ISS orbital elements, asked together with CelesTrak.</li>
            <li><strong>Image hosts</strong> for the gallery: NASA, ESO, ESA/Hubble and Wikimedia Commons.</li>
          </ul>
          <p>As with any internet request, these services receive your IP address and basic request details (such as time and the address requested) in order to answer. Our content service runs on Cloudflare, which may keep short-lived technical logs for security and error diagnosis; we do not use them to identify anyone or combine them with other data. Third-party services handle their logs under their own privacy policies.</p>
          <p>Opening a link (a gallery item's source page, the store page from <strong>Rate Star Finder</strong> in the menu, or these documents) leaves the app and opens your browser or store app, which follow their own policies. From time to time the app may ask the system to show the App Store or Google Play review sheet; Apple and Google decide whether it appears and handle any rating you leave.</p>
        </>
      ),
    },
    {
      id: "what-we-do-not-do",
      title: "4. What we do not do",
      content: (
        <>
          <ul className="list-disc space-y-2 pl-5">
            <li>No account, sign-in or registration.</li>
            <li>No advertising and no advertising identifier.</li>
            <li>No analytics, crash reporting or tracking SDKs.</li>
            <li>No sale or sharing of personal information, and no tracking across apps or websites.</li>
            <li>No access to contacts, photos, microphone, files or other apps' data. The ambient sound is a music file inside the app.</li>
          </ul>
        </>
      ),
    },
    {
      id: "retention-and-deletion",
      title: "5. Retention and deletion",
      content: "Data on your device stays until you remove it. You can delete journal entries and saved objects in the app, change your sites and settings at any time, and remove everything by clearing the app's data or uninstalling the app. Because we hold no personal data, there is nothing for us to delete on a server.",
    },
    {
      id: "security",
      title: "6. Security",
      content: "Your data stays in the app's private storage, protected by your device's security. All network requests from the app use HTTPS.",
    },
    {
      id: "children",
      title: "7. Children",
      content: "Star Finder is a general-audience astronomy app and is not directed at children. It collects no personal information from anyone, including children.",
    },
    {
      id: "changes-to-this-policy",
      title: "8. Changes to this policy",
      content: "If the app's handling of information changes, we will update this page and its effective date before the change reaches the app.",
    },
    {
      id: "contact",
      title: "9. Contact",
      content: <p>Master Dev — {emailLink}</p>,
    },
  ],
};

const termsDocument: LegalDocument = {
  company: 'Master Dev',
  contactEmail,
  effectiveDate: "December 6, 2026",
  introduction: "These terms apply to your use of Star Finder (\"the app\"), developed by Master Dev (\"we\", \"us\"). By using the app you agree to them. If you downloaded the app from the Apple App Store, Apple's Licensed Application End User License Agreement also applies; if these terms conflict with it, Apple's agreement prevails for that conflict.",
  sections: [
    {
      id: "licence",
      title: "1. Licence.",
      content: "We grant you a personal, non-exclusive, non-transferable, revocable licence to use the app on devices you own or control, for non-commercial purposes, as permitted by the store you downloaded it from.",
    },
    {
      id: "what-the-app-provides",
      title: "2. What the app provides.",
      content: "Star Finder calculates the positions of stars, planets, the Moon, satellites and deep-sky objects, shows them in a sky chart and augmented-reality view, and helps you plan and record observations. The app needs no account and contains no advertising or purchases.",
    },
    {
      id: "accuracy",
      title: "3. Accuracy.",
      content: "Positions and times are computed from published models and catalogues. They are approximate: results depend on your device's sensors, location accuracy, the age of orbital data, and conditions such as cloud, light pollution and obstructions. Do not use the app for navigation, safety-critical or professional purposes.",
    },
    {
      id: "safe-use",
      title: "4. Safe use.",
      content: (
        <ul className="list-disc space-y-2 pl-5">
          <li><strong>Never look at the Sun</strong> with your eyes, binoculars or a telescope without proper certified solar filters. The app shows the Sun's position for planning only.</li>
          <li>Stay aware of your surroundings when using the AR sky, especially outdoors at night, near roads, water or edges. Do not use it while driving.</li>
          <li>Respect private property and local rules when choosing an observing site.</li>
        </ul>
      ),
    },
    {
      id: "third-party-content",
      title: "5. Third-party content.",
      content: "Gallery images and texts belong to their owners (such as NASA, ESO, ESA/Hubble and Wikimedia Commons contributors) and are shown under their licences, with credit and source on each item and in Settings. Satellite and catalogue data come from public sources listed in the app. Your use of that content is subject to its licence, and we are not responsible for third-party websites the app links to.",
    },
    {
      id: "our-rights",
      title: "6. Our rights.",
      content: "The app, its design, illustrations, code and text, other than third-party content, belong to Master Dev. You may not copy, modify, redistribute, reverse engineer or resell the app, except where the law allows it.",
    },
    {
      id: "acceptable-use",
      title: "7. Acceptable use.",
      content: "Do not use the app unlawfully, interfere with its services, or try to access our server other than through the app.",
    },
    {
      id: "availability",
      title: "8. Availability.",
      content: "The app is provided \"as is\" and \"as available\". Features that use online data may be unavailable at times, and we may change or stop features. The core sky chart and calculations work offline.",
    },
    {
      id: "limitation-of-liability",
      title: "9. Limitation of liability.",
      content: "To the extent permitted by law, we are not liable for indirect, incidental or consequential damages, or for loss arising from reliance on the app's calculations. Nothing in these terms limits rights you have under consumer law that cannot be waived.",
    },
    {
      id: "privacy",
      title: "10. Privacy.",
      content: <p>How the app handles information is described in the {privacyLink}.</p>,
    },
    {
      id: "changes",
      title: "11. Changes.",
      content: "We may update these terms; the effective date above shows the latest version. Continuing to use the app after a change means you accept it.",
    },
    {
      id: "governing-law",
      title: "12. Governing law.",
      content: "These terms are governed by the laws of Vietnam, without prejudice to mandatory consumer protections in your country of residence.",
    },
    {
      id: "contact",
      title: "13. Contact.",
      content: <p>Master Dev — {emailLink}</p>,
    },
  ],
};

const supportDocument: LegalDocument = {
  company: 'Master Dev',
  contactEmail,
  introduction: "Star Finder is a sky atlas, augmented-reality planetarium and observation planner by Master Dev. It needs no account, has no ads and no purchases, and the sky chart works offline.",
  sections: [
    {
      id: "contact",
      title: "Contact.",
      content: <p>Email {emailLink} with your phone model, system version, app version and what you were doing. Please do not send your location.</p>,
    },
    {
      id: "the-sky-does-not-line-up-with-the-camera",
      title: "The sky does not line up with the camera.",
      content: "Calibrate the compass: move the phone in a figure eight, away from metal and magnets, then open the camera view again. Phone cases with magnets also throw the compass off.",
    },
    {
      id: "star-finder-shows-the-wrong-place",
      title: "Star Finder shows the wrong place.",
      content: <p>Allow location for Star Finder in the system settings, or set a place by hand: open the menu, choose <strong>Observation planner</strong>, tap the place name at the top, then use <strong>Use device location</strong>, find a city, or <strong>Enter coordinates</strong>. Until the phone reports a position, the sky uses the place chosen in the planner.</p>,
    },
    {
      id: "the-camera-view-stays-dark",
      title: "The camera view stays dark.",
      content: "Allow the camera for Star Finder in the system settings. The sky chart works without it.",
    },
    {
      id: "the-iss-satellites-or-the-gallery-do-not-load",
      title: "The ISS, satellites or the gallery do not load.",
      content: "These need an internet connection. Satellite positions downloaded earlier are kept for use offline.",
    },
    {
      id: "changing-the-language",
      title: "Changing the language.",
      content: <p>Open <strong>Settings</strong> from the menu (or the settings icon at the top of the Observation planner) and choose one of the 13 languages under <strong>App language</strong>.</p>,
    },
    {
      id: "deleting-your-data",
      title: "Deleting your data.",
      content: "Everything Star Finder keeps (places, journal, saved objects and settings) is on your phone. Delete journal entries in the Journal and remove saved objects in the Atlas; uninstalling the app or clearing its data deletes everything.",
    },
  ],
};


export const starFinderPages: AppDocumentPage[] = [
  { label: "Privacy", route: privacyRoute, title: "Privacy Policy", document: policyDocument },
  { label: "Terms", route: "/star-finder/terms", title: "Terms of Use", document: termsDocument },
  { label: "Support", route: "/star-finder/support", title: "Support", document: supportDocument },
];
