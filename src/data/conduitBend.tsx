import type { AppDocumentPage, LegalDocument } from '../types';

const company = 'Master Dev';
const contactEmail = 'nganmaster13@gmail.com';
const privacyRoute = '/conduit-bending/policy';
const linkClass = 'text-ink underline underline-offset-4 hover:text-accent';
const emailLink = <a href={`mailto:${contactEmail}`} className={linkClass}>{contactEmail}</a>;
const privacyLink = <a href={privacyRoute} className={linkClass}>Privacy Policy</a>;
const appleRefundLink = <a href="https://reportaproblem.apple.com" className={linkClass}>reportaproblem.apple.com</a>;

const supportDocument: LegalDocument = {
  company,
  contactEmail,
  introduction: (
    <>Email {emailLink} for help using the app, to report a calculation or reference error, or to make a privacy request. We aim to send an initial reply within 48 hours. Investigating an issue or completing a privacy request may take longer.</>
  ),
  sections: [
    {
      id: 'find-the-right-tool',
      title: 'Find the right tool',
      content: 'Use Obstacle Fit to compare bend angles for a measured space. Use Bend Planner for a 90° stub-up, a saddle or another supported bend layout. The offset tools cover standard, rolling and parallel offsets, plus matching bend marks or centers. Open the Electrical category for Conduit Fill, Wire Size, AWG Conversion and Ohm’s law. The Tables category includes conduit dimensions and offset bend factors.',
    },
    {
      id: 'check-an-unexpected-result',
      title: 'Check an unexpected result',
      content: 'Confirm the measurement units and replace the sample values. For a bend, check your conduit type and trade size, bender or shoe, radius, and whether marks are measured from the start or end of stock where that choice is available. For Conduit Fill, check the raceway type and size, wire gauge and quantity in each group, and the supported insulation types. The app’s fill tables are based on U.S. NEC 2017. Verify field measurements and locally adopted requirements before using a result on a job.',
    },
    {
      id: 'report-a-problem',
      title: 'Report a problem',
      content: 'Send the tool name, the steps that led to the problem, your input values and units, and the result you saw and expected. Include the selected bender, shoe, conduit or wire details if relevant. For an app problem, include your phone or tablet model, iOS or Android version and the app version and build number shown in Settings under App information. A screenshot with confidential details removed can help us reproduce the issue. Leave out passwords and private project or customer information.',
    },
    {
      id: 'ads-and-remove-ads-on-iphone-and-ipad',
      title: 'Ads and Remove Ads on iPhone and iPad',
      content: <>Remove Ads is a one-time purchase. If you reinstall the app or move to another device, sign in with the same Apple ID and tap Settings › Restore purchase. If a purchase is waiting for approval through Ask to Buy, ads disappear as soon as it is approved. To request a refund, use {appleRefundLink}. Ads return if Apple refunds the purchase. To change ad privacy choices, use Settings › Privacy choices in the app, where available, or iOS Settings › Privacy &amp; Security › Tracking.</>,
    },
    {
      id: 'offline-use-and-privacy-requests',
      title: 'Offline use and privacy requests',
      content: (
        <>
          <p>Calculators and bundled reference tables work offline without a Conduit Bending account. Store reviews, external references, ads, purchases and email delivery need an internet connection. If your device has no email app set up, copy the address above and send your message from another device or a webmail service.</p>
          <p>To ask about, correct or delete support correspondence, email the address above with “Privacy request” in the subject. See the {privacyLink} for instructions on clearing data stored on your device and managing backups.</p>
        </>
      ),
    },
  ],
};

const privacyDocument: LegalDocument = {
  company,
  contactEmail,
  lastUpdated: 'December 13, 2026',
  introduction: (
    <>This policy explains how Conduit Bending for iOS and Android, its support email and its legal and support pages handle information. The developer identified on the app’s App Store or Google Play listing is responsible for Conduit Bending. For privacy questions and requests, email {emailLink}.</>
  ),
  sections: [
    {
      id: 'calculator-inputs-and-local-storage',
      title: 'Calculator inputs and local storage',
      content: (
        <>
          <p>Conduit Bending processes bend measurements, angles, electrical inputs and tool searches on your device. The developer does not receive your inputs or results from the calculators, and analytics or ad partners do not receive them either. The app has no account registration or developer cloud sync, and it does not include third-party crash-reporting SDKs. It does not request access to your location, contacts, camera or microphone.</p>
          <p>The app keeps certain recent offset measurements and preferences in local app storage so that they are available when you return. These include your language, appearance, units, input method, selected bender and conduit, and display preferences. The app also stores whether you finished the introduction, a launch count used to time a store review prompt and ads, and a local copy of its bundled bender reference data. On iOS it also stores whether you own Remove Ads, when an ad-free break ends, and when ads were last shown, so that it can space them out.</p>
        </>
      ),
    },
    {
      id: 'advertising-in-the-ios-app',
      title: 'Advertising in the iOS app',
      content: (
        <>
          <p>
            Conduit Bending for iOS is free and shows ads. The Android app currently shows no ads. Ads on iOS are served by Google AdMob through the Google Mobile Ads SDK. AdMob may fill an ad request from its mediation partners Unity Ads and Liftoff Monetize (Vungle). These companies receive information from your device to deliver ads, limit how often you see them, measure impressions and clicks, detect fraud and, where you allow it, personalize ads. This information can include your IP address and approximate location derived from it, device and operating system details, language, app version, ad interactions and an identifier for advertising when you permit one. Their own privacy policies govern this processing. See{' '}
            <a href="https://policies.google.com/technologies/ads" className={linkClass}>policies.google.com/technologies/ads</a>,{' '}
            <a href="https://unity.com/legal/game-player-and-app-user-privacy-policy" className={linkClass}>unity.com/legal/game-player-and-app-user-privacy-policy</a>{' '}and{' '}
            <a href="https://liftoff.io/privacy-policy/" className={linkClass}>liftoff.io/privacy-policy</a>.
          </p>
          <p>iOS asks once whether Conduit Bending may track you across apps and websites owned by other companies. If you allow it, ad partners can use your device’s advertising identifier to show more relevant ads. If you decline, they cannot access that identifier and you still see ads, which are less personalized. Every tool works the same either way. You can change this choice at any time in iOS Settings › Privacy &amp; Security › Tracking.</p>
          <p>In the European Economic Area, the United Kingdom, Switzerland and other places where the law requires it, Google’s consent message asks for your choices before ads are requested. To review or change them later, open Settings › Privacy choices in the app. Conduit Bending is not directed to children under 13 and does not knowingly collect their personal information.</p>
        </>
      ),
    },
    {
      id: 'remove-ads-purchase-and-ad-free-breaks',
      title: 'Remove Ads purchase and ad-free breaks',
      content: (
        <>
          <p>On iOS you can remove all ads with Remove Ads, a one-time in-app purchase. Apple processes the payment. The developer receives no payment card or billing details. StoreKit verifies the purchase on your device, and the app does not send it to a developer server. Apple’s privacy policy governs the purchase and your Apple ID.</p>
          <p>You can also choose to watch a rewarded ad for a period without ads. The app records only when that period ends.</p>
        </>
      ),
    },
    {
      id: 'analytics-and-remote-configuration',
      title: 'Analytics and remote configuration',
      content: (
        <>
          The iOS app uses Google Analytics for Firebase and Firebase Remote Config to understand overall app engagement and receive settings such as which ad formats are enabled and how often they may appear. Firebase Analytics records screen transitions, which calculator screens are opened and how long they stay open, general app preferences (such as language, theme and unit), ad loading/display/click and estimated ad-value events, and Remove Ads purchase or restore outcomes. It does not collect your calculator measurements, search text or contact details. When App Tracking Transparency is declined, ad personalization and ad user-data signals are disabled. Firebase processes an app instance identifier and basic device and app details to deliver these features. See{' '}
          <a href="https://firebase.google.com/support/privacy" className={linkClass}>firebase.google.com/support/privacy</a>.
        </>
      ),
    },
    {
      id: 'clipboard-external-links-and-store-reviews',
      title: 'Clipboard, external links and store reviews',
      content: (
        <>
          <p>When you choose to copy a supported result, the app writes the selected text to the system clipboard. Your operating system manages the clipboard. Text may be available to other apps or synced to another device depending on your device settings and actions.</p>
          <p>If you open a manufacturer reference or a web version of a legal page, your browser connects to that site. The destination may receive connection information such as your IP address, browser type and requested page. The app does not attach your measurements or results to those links. The host for our legal and support pages may process this information to deliver and protect the pages. The pages do not include analytics scripts, advertising or contact forms.</p>
          <p>Apple or Google handles store ratings and reviews, including ratings and review text that you choose to submit. Store reviews may appear publicly with your store profile. Google Play may share reviews submitted in a closed test privately with the developer. Use the relevant store account to manage or delete your review. The store’s privacy policy governs its handling of reviews, downloads and store diagnostics.</p>
        </>
      ),
    },
    {
      id: 'information-you-email-to-support',
      title: 'Information you email to support',
      content: (
        <>
          <p>The in-app Email support button opens a draft in your email app. It fills in the recipient and subject. It does not attach calculator data or send a message on your behalf. If you send the email, we receive your email address, any display name, and the message and attachments you provide. This may include your app version, device model or example measurements if you choose to include them.</p>
          <p>We use support correspondence to respond, reproduce and resolve issues, and process privacy requests. The email providers involved deliver and store messages. Access on the developer’s side is limited to those handling your request. Any provider processing personal information on our behalf must protect it to a standard consistent with this policy and applicable store requirements. We may disclose information when legally required. We do not sell personal information for money or use support correspondence for advertising. Sharing device information with ad partners as described above may be considered a “sale” or “sharing” under some U.S. state laws. Where those laws apply, use Settings › Privacy choices or decline tracking to opt out.</p>
        </>
      ),
    },
    {
      id: 'retention-and-deletion',
      title: 'Retention and deletion',
      content: (
        <>
          <p>Local measurements and settings stay on your device until you replace them or remove the app’s data. On Android, open Settings, find Conduit Bending under Apps, and use Clear storage or Clear data. On iOS, choose Delete App to remove its local data. Offload App keeps that data. Deleting the app does not cancel a Remove Ads purchase. Your Apple ID keeps it, and Restore purchase in Settings brings it back. Your device settings determine whether a system backup can retain or restore a copy. Manage backup copies through your device or backup provider. The developer cannot access or erase this local data remotely.</p>
          <p>We keep support correspondence while we resolve the request and any necessary follow-up. We delete it when it is no longer needed for those purposes, unless the law requires us to keep it. To ask for access, a correction or deletion, or to withdraw your permission for further follow-up, email {emailLink}. We may ask you to confirm the sender address to protect your correspondence. You can decline to send support information and still use the calculators and references.</p>
        </>
      ),
    },
    {
      id: 'changes-to-this-policy',
      title: 'Changes to this policy',
      content: 'If our data practices change, we will update this policy, revise the date and make the current version available in the app’s settings and on the Conduit Bending website.',
    },
  ],
};

const termsDocument: LegalDocument = {
  company,
  contactEmail,
  lastUpdated: 'December 10, 2026',
  introduction: 'These terms apply to Conduit Bending for iOS and Android. The publisher is the developer identified on the app listing in the store where you obtained the app. These terms cover your use of the calculators, diagrams and reference material.',
  sections: [
    {
      id: 'what-conduit-bend-provides',
      title: 'What Conduit Bending provides',
      content: 'Conduit Bending is an offline planning and reference tool. The bending tools estimate marks and dimensions for offsets, rolling and parallel layouts, stub-ups, saddles and other supported bends. Obstacle Fit compares supported angles against the space and clearances you enter. The app also includes bender and conduit references, bend factors, AWG conversion, wire sizing, Ohm’s law and conduit fill. Every feature is free and works without a Conduit Bending account or subscription.',
    },
    {
      id: 'ads-and-the-remove-ads-purchase',
      title: 'Ads and the Remove Ads purchase',
      content: (
        <>
          <p>Conduit Bending for iOS shows ads, and the Android app currently shows none. Ads are provided by Google AdMob and its partners. Advertisers are responsible for their ads, and offers you open from an ad are governed by the advertiser’s terms.</p>
          <p>Remove Ads is an optional one-time, non-consumable in-app purchase that removes every ad from the iOS app for your Apple ID. It does not unlock extra features and does not renew. The App Store shows the price in your local currency before you confirm, and Apple charges it to your Apple ID. You can restore the purchase on your other iPhone and iPad devices, or after reinstalling, with Restore purchase in Settings. Apple handles refund requests at {appleRefundLink}. If Apple refunds or revokes the purchase, ads return.</p>
          <p>You can also watch a rewarded ad to use the app without ads for the time shown in the offer. When that time ends, ads return automatically. Ad-free time has no cash value and cannot be transferred.</p>
        </>
      ),
    },
    {
      id: 'check-bend-plans',
      title: 'Check bend plans before fabrication',
      content: 'Replace sample inputs with job measurements and confirm the units, conduit type and trade size. Check the selected bender, shoe, radius, take-up and mark reference against the tool you will use. Some planner outputs show geometric tangent points or arc centers along straight stock. Match the displayed reference to the tool’s markings and instructions before transferring a mark. Verify stock length, clearance, tool access and springback against actual site conditions before cutting or bending.',
    },
    {
      id: 'check-electrical-results',
      title: 'Check electrical results before installation',
      content: (
        <>
          <p>Wire Size estimates a copper THHN/THWN-2 conductor size for the entered design current and selected 60 °C or 75 °C terminal rating under the conditions shown in the app. Verify load factors, ampacity adjustments, voltage drop, overcurrent protection and equipment ratings separately. Conduit Fill uses U.S. NEC 2017 reference tables for supported raceways and individual insulated conductors. Other conductor or raceway types, short nipples and special installation conditions may require a separate calculation. AWG Conversion reports conductor dimensions and metal area. The Ohm’s law calculator uses a simple DC resistive model.</p>
          <p>Use the app’s results for planning and have a qualified person verify decisions that affect electrical or jobsite safety. Installation work must follow the locally adopted code and edition, manufacturer instructions and the requirements of the authority having jurisdiction. Consult those requirements for inspections, permits and approval.</p>
        </>
      ),
    },
    {
      id: 'app-license-and-reference-sources',
      title: 'App license and reference sources',
      content: (
        <>
          <p>
            You may use the app and your calculated results for personal or professional planning, subject to applicable law and your store license.{' '}
            <a href="https://www.apple.com/legal/internet-services/itunes/dev/stdeula/" className={linkClass}>Apple’s standard Licensed Application End User License Agreement</a>{' '}
            applies to App Store downloads where no custom license is specified in App Store Connect. The{' '}
            <a href="https://play.google.com/intl/en_us/about/play-terms/" className={linkClass}>Google Play Terms of Service</a>{' '}
            apply to use of Google Play and content obtained through it. These usage terms supplement the applicable store terms.
          </p>
          <p>The app, its illustrations and reference materials remain subject to the rights of their respective owners. Open-source components retain their own licenses. Manufacturer names and model numbers identify tools and sources. They are trademarks of their respective owners. Conduit Bending is not affiliated with, sponsored by or endorsed by any manufacturer it references. Consult the manufacturer for compatibility, operating instructions and current specifications. External sites have their own terms.</p>
        </>
      ),
    },
    {
      id: 'accuracy-updates-and-consumer-rights',
      title: 'Accuracy, updates and consumer rights',
      content: 'Results depend on your inputs and the tool’s stated assumptions. Reference tables reflect particular source editions, products and materials. We may correct calculations, update references or change available features in future releases. To the extent permitted by applicable law, the developer does not guarantee suitability for a particular installation. You retain all consumer rights, warranties and remedies that apply under mandatory law.',
    },
    {
      id: 'contact-and-changes-to-these-terms',
      title: 'Contact and changes to these terms',
      content: <>Email {emailLink} with questions about these terms or to report an error. The {privacyLink} explains how we handle support messages. The current terms and revision date are available in the app’s settings and on the Conduit Bending website.</>,
    },
  ],
};

export const conduitBendPages: AppDocumentPage[] = [
  { label: 'Support', route: '/conduit-bending/support', title: 'Support', document: supportDocument },
  { label: 'Privacy', route: privacyRoute, title: 'Privacy Policy', document: privacyDocument },
  { label: 'Terms', route: '/conduit-bending/terms', title: 'Terms of Use', document: termsDocument },
];
