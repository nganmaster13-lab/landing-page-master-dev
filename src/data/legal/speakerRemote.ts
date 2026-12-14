import type { StoredAppDocumentPage, StoredAppLegalGroup, StoredLegalDocument } from '../../types';

const contactEmail = 'nganmaster13@gmail.com';

const applicationDetails = `**Application:** Speaker Remote for Sonos S1 S2 (formerly SetupSpeaker, \`com.nganmaster13.setupspeaker\`)

**Developer Contact:** [${contactEmail}](mailto:${contactEmail})`;

const policyDocument: StoredLegalDocument = {
  company: 'Master Dev',
  contactEmail,
  lastUpdated: 'December 11, 2026',
  introduction: applicationDetails,
  sections: [
    {
      id: 'overview',
      title: '1. Overview',
      content: `This Privacy Policy explains how **Speaker Remote for Sonos S1 S2** ("the App", "we", "our") handles information when you use our mobile application on iOS and Android.

We designed the App to work without user accounts, sign-ins, or developer-operated cloud servers. We do not sell your personal information. The iPhone and iPad version contains no advertising. The Android version from Google Play shows ads served by Google AdMob, as described under "Advertising (Android version only)" below; that data goes from your device to Google, not to us.`,
    },
    {
      id: 'information-stored-locally-on-your-device',
      title: '2. Information Stored Locally on Your Device',
      content: `All personal library items and preferences remain strictly on your device:

- **Imported Audio Files & Voice Memos:** Audio files you import from your device's file picker and voice memos recorded on iPhone (\`Recordings/\` folder) are stored locally inside the App's private storage directory. They are never uploaded to our servers.
- **App Preferences & Organization:** Custom speaker room names and each room's optional sound profile (equalizer, balance and crossfade applied when that speaker connects), playlists, favorite track IDs, recent search queries, equalizer settings, stereo balance, crossfade duration, theme (Dark/Light), language (one of 15 supported languages), and onboarding completion status are stored locally in device preferences (\`SharedPreferences\` / \`UserDefaults\`).
- **Speaker Sound Check tones:** Test tones are generated on your device and written as short temporary audio files to the system temporary folder so they can be played. They contain no personal data and are never uploaded.
- **Deletion:** You can delete individual tracks, recordings, playlists, room names, room sound profiles, or recent searches inside the App at any time, or remove all local data by uninstalling the App.`,
    },
    {
      id: 'device-permissions-we-request',
      title: '3. Device Permissions We Request',
      content: `The App requests permissions only in context when you use the corresponding feature. Core audio playback continues to work if optional permissions are declined.

- **Bluetooth (Android only):** Used solely to discover nearby Bluetooth audio speakers, pair and connect them, and show your active speaker. We do not collect or store location data (\`neverForLocation\`). **On iPhone the App does not request Bluetooth permission:** you pair speakers in iOS Settings and switch outputs with the system audio picker; the App only reads which output is currently playing.
- **Microphone (iOS only):** Used only when you activate **Live Microphone** (to pass your voice in real time to your connected audio output) or **Recorder** (to save a local \`.m4a\` voice memo in your library). Microphone audio is never transmitted to any server.
- **Local Network (iOS):** Asked the first time you tap **Find Sonos speakers** on the Rooms tab. It lets the App find Sonos speakers on your Wi-Fi and send them playback, volume, EQ, grouping and sleep-timer commands, and lets a speaker play this App's music. Android needs no extra permission for this. If you decline, everything else in the App keeps working.
- **Notifications (Android 13+) & Foreground Media Service:** Used to display media playback controls on your lock screen and notification shade while audio is playing, including while the App's music plays on a Sonos room (the buttons then control that room).`,
    },
    {
      id: 'third-party-services-network-requests',
      title: '4. Third-Party Services & Network Requests',
      content: `- **Sonos Speakers on Your Home Network:** To control Sonos S1 and S2 speakers, the App talks directly from your phone to the speakers on your own Wi-Fi network (port 1400). It reads speaker and room names, the group layout, the current track, volume and EQ, and sends the commands you choose. This traffic stays on your local network: it does not use a Sonos account, it does not pass through any developer server, and nothing is sent to us. Speaker addresses are kept in memory only while the App is open. If you choose a Sonos room under **Play this app's music on**, the App saves that room's name and Sonos ID on your device so it can find the room again next time; choosing **This phone** deletes them. When the App's own music plays on a Sonos room, the speaker fetches online tracks straight from the music catalog (Audius), and fetches songs from your library from the App itself over your Wi-Fi: while that happens the App serves only the songs you chose to play, at random one-time addresses, to devices on your local network, and stops when you play elsewhere. Your files are not uploaded anywhere. So that the App can show and control that music again if it was closed while the speaker kept playing, it saves on your device the room's Sonos ID and the list of songs it sent to the speaker (titles, artists, artwork and stream addresses); this is deleted when that playback ends or the speaker plays something else.
- **Online Music Discovery & Streaming (Audius):** When you browse Trending tracks, search the online catalog, or play an online track, the App sends requests directly from your device to the public Audius API (\`https://api.audius.co/v1/\`) and decentralized Audius content nodes to retrieve track metadata, artwork, and audio streams. Those third-party servers receive standard technical connection data (such as your IP address and HTTP headers) and are governed by Audius's own Privacy Policy and Copyright Policies.
- **External Links & Reports:** Tapping track links, license links, Privacy Policy, Terms of Service, Rate the app, or Contact Us opens external web pages, the app store, or your email app outside the App. **Report a problem with this track** opens your email app with the track's title, artist, link and ID filled in; nothing is sent unless you send that email yourself.
- **Advertising (Android version only):** The Google Play version shows ads from **Google AdMob**: an ad may appear when you open or return to the App, and a full-screen ad may appear after a number of taps. It also uses **Firebase Remote Config** (Google) to set how often ads appear. Every ad request is marked for child-directed treatment, limited to G-rated content and set to non-personalized ads, so ads are not chosen from your past behaviour. To serve and measure ads and to prevent fraud, Google's SDKs process your device's advertising ID, the Firebase installation ID, your IP address (used to estimate an approximate location), device and app information, your interactions with ads, and crash and diagnostic data. This data is sent directly from your device to Google, not to us, and is governed by [Google's Privacy Policy](https://policies.google.com/privacy) and [How Google uses information from sites or apps that use our services](https://policies.google.com/technologies/partner-sites). You can reset or delete your advertising ID in Android **Settings → Privacy → Ads**.
- **iPhone and iPad version:** contains **no advertising and no analytics SDKs** and shows no ads. We do not track you across other companies' apps or websites. If this ever changes, this Privacy Policy and the store disclosures will be updated before that release.`,
    },
    {
      id: 'childrens-privacy',
      title: "5. Children's Privacy",
      content:
        'The App is intended for a general audience (13+ on Google Play; 4+ general utility on the Apple App Store without child-directed tracking). Because we do not collect personal information or operate user accounts, we do not knowingly collect personal data from children under 13 (or the applicable age in your jurisdiction). On Android, every ad request is flagged for child-directed treatment, so Google does not use it for personalized advertising.',
    },
    {
      id: 'changes-to-this-policy',
      title: '6. Changes to This Policy',
      content:
        'If we update our data practices or add new network features, we will update the "Last updated" date above and publish the revised Privacy Policy at [https://masterdev13.netlify.app/speaker-remote/policy/](https://masterdev13.netlify.app/speaker-remote/policy/).',
    },
    {
      id: 'contact-us',
      title: '7. Contact Us',
      content: `If you have questions about this Privacy Policy or your local data, contact us at [${contactEmail}](mailto:${contactEmail}).`,
    },
  ],
};

const termsDocument: StoredLegalDocument = {
  company: 'Master Dev',
  contactEmail,
  lastUpdated: 'December 9, 2026',
  introduction: applicationDetails,
  sections: [
    {
      id: 'acceptance-of-terms',
      title: '1. Acceptance of Terms',
      content:
        'By downloading or using **Speaker Remote for Sonos S1 S2** ("the App"), you agree to these Terms of Use. If you do not agree, please do not use the App. You must be at least 13 years old (or have consent from a parent or legal guardian where required by local law) to use the App.',
    },
    {
      id: 'independent-application-non-affiliation',
      title: '2. Independent Application & Non-Affiliation',
      content: `The App is an independent audio utility and music player. It is **not** affiliated with, sponsored by, or endorsed by any speaker or audio hardware manufacturer. All hardware compatibility depends on standard device Bluetooth and system audio output capabilities.

**Sonos:** The App is not affiliated with, endorsed by or sponsored by Sonos, Inc. Sonos is a trademark of Sonos, Inc., and the name is used only to say which speakers the App can control. The App controls Sonos S1 and S2 speakers over your local network using the speakers' built-in local control interface. Sonos does not document or support this interface for third parties, so a Sonos firmware update, a network setting (for example UPnP turned off, a guest network or separate VLANs) or a speaker model may stop some or all Sonos features from working. Sonos features are provided "as is" and we cannot guarantee that they will keep working with every speaker or firmware version.`,
    },
    {
      id: 'your-audio-files-recordings',
      title: '3. Your Audio Files & Recordings',
      content: `- You retain all rights to audio files you import from your device and voice memos you record using the App.
- You are solely responsible for ensuring that you have the necessary rights to import, store, and play any local audio files on your device, and for complying with local recording consent laws when using Live Microphone or Recorder.`,
    },
    {
      id: 'open-licensed-online-music-audius',
      title: '4. Open-Licensed Online Music (Audius)',
      content: `- Online tracks surfaced in the App are streamed directly from the public Audius network (\`api.audius.co\`) and filtered to tracks marked streamable and permitted for commercial player use under the **Audius Open Music License (OML)** or an applicable Creative Commons license displayed on the track.
- Copyright and ownership of streamed tracks remain with their respective creators and rights holders.
- Streaming availability depends on third-party decentralized nodes; we do not guarantee uninterrupted availability of any specific third-party track.
- For copyright or licensing concerns regarding a streamed track, please consult the license link shown in the App or [Audius's copyright policy](https://help.audius.co/product/what-are-the-audius-copyright-policies-and-processes).`,
    },
    {
      id: 'acceptable-use',
      title: '5. Acceptable Use',
      content: `- Do not reverse engineer, tamper with, or disrupt third-party streaming APIs accessed through the App.
- Do not use Live Microphone or Bluetooth audio playback in violation of applicable noise, safety, or privacy laws.`,
    },
    {
      id: 'disclaimer-of-warranties-limitation-of-liability',
      title: '6. Disclaimer of Warranties & Limitation of Liability',
      content:
        'The App is provided **"as is"** and **"as available"** without warranties of any kind, express or implied. Because Bluetooth pairing, audio latency, and third-party speaker behavior depend on your device hardware and operating system, we do not guarantee compatibility with every speaker model or zero-latency Bluetooth microphone output. To the maximum extent permitted by law, the developer is not liable for indirect, incidental, or consequential damages arising from your use of the App.',
    },
    {
      id: 'changes-contact',
      title: '7. Changes & Contact',
      content: `We may update these Terms of Use from time to time at [https://masterdev13.netlify.app/speaker-remote/terms/](https://masterdev13.netlify.app/speaker-remote/terms/). Questions? Contact [${contactEmail}](mailto:${contactEmail}).`,
    },
  ],
};

const supportDocument: StoredLegalDocument = {
  company: 'Master Dev',
  contactEmail,
  introduction: applicationDetails,
  sections: [
    {
      id: 'controlling-sonos-s1-s2-speakers',
      title: '1. Controlling Sonos S1 & S2 Speakers',
      content: `- Connect this phone to the **same Wi-Fi** as your Sonos speakers. Guest networks, separate VLANs and mobile data are not supported.
- Open the **Rooms** tab and tap **Find Sonos speakers** in the **Sonos on Wi-Fi** card. Each room or group appears with an S1 or S2 badge.
- **On iPhone:** allow **Local Network** access when asked. If you tapped Don't Allow, turn it on in **Settings › Privacy & Security › Local Network** (or **Settings › Speaker Remote**), then tap **Retry**. The first search can finish before you answer the prompt, so tap **Retry** once after allowing.
- Tap a room to play/pause, skip, change each speaker's volume or mute, adjust the speaker's own **Bass**, **Treble** and **Loudness**, set a sleep timer, and use **Group rooms** to add or remove rooms from the group.
- **Play this app's music on Sonos:** in a room, tap **Play this app's music here** (or pick the room under **Play this app's music on** in the speaker screen). Online tracks and songs from your library then play on that room with the App's own player buttons, no AirPlay needed. The choice is remembered and the room is found again when the App opens; pick **This phone** to switch back. Online tracks keep playing with the App in the background; songs from your library stream from your phone, so keep the App open while they play. Closing the App does not stop the speaker: online tracks play on, and when you open the App again it shows what the room is playing so you can control it. On Android, the notification and lock screen show the room's song with buttons that control the speaker. On iPhone, control the speaker from the App: the lock screen only shows controls for audio playing on the phone itself.
- If no speakers are found, check that the speakers are powered on and that **UPnP** is turned on in the Sonos app (Settings › System › Network, where available).
- The App is not affiliated with Sonos, Inc. and uses the speakers' local control interface; a Sonos firmware update can change how it behaves. Tell us at the email below if something stops working.`,
    },
    {
      id: 'connecting-a-bluetooth-speaker',
      title: '2. Connecting a Bluetooth Speaker',
      content: `- Make sure your speaker is powered on and in **Bluetooth pairing mode**.
- **On Android:** Tap the speaker status pill on Home (or open **Settings → Add Speaker**) and allow Bluetooth permission when prompted. If your phone requires completing the audio link in system settings, tap **Open Settings** and select your speaker.
- **On iPhone:** Turn on the speaker's pairing mode and pair it once in **Settings › Bluetooth**. Then tap the speaker status pill on Home and choose it in **Audio outputs / AirPlay**. iOS does not let apps scan for or pair Bluetooth speakers, so the App does not ask for Bluetooth permission.
- Once connected, open **Rooms** and tap **Save as room** to assign a custom room name (such as Living Room or Bedroom).`,
    },
    {
      id: 'playing-local-music-files',
      title: '3. Playing Local Music Files',
      content: `- Open **My music** on Home (or **Settings → Music Library**) and tap **Add music from Files**.
- Supported formats include MP3, M4A, AAC, WAV, FLAC, ALAC (iOS), and OGG/Opus (Android).
- Swipe left on a song to remove it from your local library, or tap \`•••\` to favorite it or add it to a playlist.`,
    },
    {
      id: 'equalizer-balance-crossfade-sleep-timer',
      title: '4. Equalizer, Balance, Crossfade & Sleep Timer',
      content: `Open **Settings** to adjust the **3-band Equalizer** (Flat, Bass boost, Vocal, Bright, Night, or custom Bass/Mid/Treble), **Balance** (Left/Right), **Crossfade** (0–12 seconds), and **Sleep timer** (available while a song is playing).

**Room EQ:** On the **Rooms** tab, tap the sound-profile button next to a room (or long-press the room → **Room Sound Profile**) to save an equalizer, balance and crossfade for that speaker. It is applied automatically whenever that speaker connects; choose **Use global default sound** to remove it.

**Speaker Sound Check:** Open it from **Home**, **Settings** or the speaker sheet. Lower your volume first, then play the Left, Stereo and Right tones and the Bass, Mid and Treble sweeps. Adjust **Balance** while listening; with a room connected, the result is saved to that room. Tones are generated on the device and work offline.`,
    },
    {
      id: 'live-microphone-voice-recorder-iphone',
      title: '5. Live Microphone & Voice Recorder (iPhone)',
      content: `- Keep your iPhone away from the speaker while **Live Microphone** is active to avoid audio feedback. A slight delay is normal over Bluetooth audio.
- Saved recordings from **Recorder** appear in **My music → Recordings**.`,
    },
    {
      id: 'online-music-copyright-attribution',
      title: '6. Online Music & Copyright Attribution',
      content: `Online tracks require an internet connection and are streamed under open licenses from Audius. Tap the \`•••\` menu on the **Playing** screen or **Settings → Music rights** to view track licenses and copyright attribution.

To report a copyright or content problem, tap \`•••\` on the **Playing** screen → **Report a problem with this track**. Your email app opens with the track details; we review reports and pass copyright claims to Audius.`,
    },
    {
      id: 'contact-us',
      title: 'Contact Us',
      content: `Need help, found a bug, or want to report a licensing issue? Email [${contactEmail}](mailto:${contactEmail}) with your device model, OS version, and a short description of the issue. For speaker problems, also tell us the speaker model, whether it is on S1 or S2, and what you tapped when it failed.`,
    },
  ],
};

export const speakerRemotePages: StoredAppDocumentPage[] = [
  { id: 'policy', label: 'Privacy', route: '/speaker-remote/policy', title: 'Privacy Policy', document: policyDocument },
  { id: 'terms', label: 'Terms', route: '/speaker-remote/terms', title: 'Terms of Use', document: termsDocument },
  { id: 'support', label: 'Support', route: '/speaker-remote/support', title: 'Support', document: supportDocument },
];

export const speakerRemoteLegalGroup: StoredAppLegalGroup = {
  id: 'setup-speaker',
  appId: 'setup-speaker',
  appName: 'Speaker Remote for Sonos S1 S2',
  slug: 'speaker-remote',
  order: 4,
  published: true,
  pages: speakerRemotePages,
};
