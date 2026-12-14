import type {
  StoredAppDocumentPage,
  StoredAppLegalGroup,
  StoredLegalDocument,
  StoredPolicySection,
} from '../../types';

export function slugify(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/gi, 'd')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function parseMarkdownIntoDocument(markdown: string): {
  introduction: string;
  sections: StoredPolicySection[];
} {
  const lines = markdown.replace(/\r\n/g, '\n').split('\n');
  const introLines: string[] = [];
  const rawSections: Array<{ title: string; lines: string[] }> = [];
  let currentSection: { title: string; lines: string[] } | null = null;
  let inCodeFence = false;

  for (const line of lines) {
    if (/^\s*```/.test(line)) {
      inCodeFence = !inCodeFence;
    }

    const headingMatch = !inCodeFence ? /^##\s+(.+?)\s*#*$/.exec(line) : null;
    if (headingMatch) {
      if (currentSection) {
        rawSections.push(currentSection);
      }
      currentSection = { title: headingMatch[1].trim(), lines: [] };
      continue;
    }

    if (currentSection) {
      currentSection.lines.push(line);
    } else {
      introLines.push(line);
    }
  }

  if (currentSection) {
    rawSections.push(currentSection);
  }

  const usedIds = new Set<string>();
  const sections: StoredPolicySection[] = rawSections.map((sec, index) => {
    const baseId = slugify(sec.title) || `section-${index + 1}`;
    let id = baseId;
    let counter = 2;
    while (usedIds.has(id)) {
      id = `${baseId}-${counter++}`;
    }
    usedIds.add(id);

    return {
      id,
      title: sec.title,
      content: sec.lines.join('\n').trim(),
    };
  });

  return {
    introduction: introLines.join('\n').trim(),
    sections,
  };
}

export type StarterPageKind = 'policy' | 'terms' | 'support' | 'overview';

export function createStarterDocument(
  kind: StarterPageKind,
  appName: string,
  slug: string,
  company: string,
  contactEmail: string
): StoredLegalDocument {
  const today = new Date().toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  if (kind === 'policy') {
    return {
      company,
      contactEmail,
      lastUpdated: today,
      introduction: `This Privacy Policy explains how **${appName}** ("the app"), developed by ${company} ("we", "us"), handles information when you use the app.`,
      sections: [
        {
          id: 'summary',
          title: '1. Summary',
          content: `- ${appName} is built with privacy in mind.\n- We do not sell your personal data.\n- Contact us anytime at [${contactEmail}](mailto:${contactEmail}).`,
        },
        {
          id: 'information-we-process',
          title: '2. Information We Process',
          content: `Describe what data stays on the user's device and what, if anything, is sent to third-party services or servers.`,
        },
        {
          id: 'your-rights',
          title: '3. Your Choices & Rights',
          content: `You can delete local app data at any time by clearing app storage or uninstalling ${appName}. For privacy requests, email [${contactEmail}](mailto:${contactEmail}).`,
        },
        {
          id: 'contact',
          title: '4. Contact',
          content: `${company}\nEmail: [${contactEmail}](mailto:${contactEmail})`,
        },
      ],
    };
  }

  if (kind === 'terms') {
    return {
      company,
      contactEmail,
      lastUpdated: today,
      introduction: `These Terms of Use apply to **${appName}**, developed by ${company}. By downloading or using the app, you agree to these Terms and our [Privacy Policy](/${slug}/policy).`,
      sections: [
        {
          id: 'licence',
          title: '1. Licence',
          content: `We grant you a personal, non-exclusive, non-transferable, revocable licence to use ${appName} on compatible devices you own or control.`,
        },
        {
          id: 'acceptable-use',
          title: '2. Acceptable Use',
          content: `Do not misuse ${appName}, attempt unauthorized access, or reverse-engineer protected parts of the app except where permitted by law.`,
        },
        {
          id: 'liability',
          title: '3. Disclaimer & Limitation of Liability',
          content: `${appName} is provided "as is" and "as available" to the maximum extent permitted by applicable law.`,
        },
        {
          id: 'contact',
          title: '4. Contact',
          content: `Questions about these Terms? Email [${contactEmail}](mailto:${contactEmail}).`,
        },
      ],
    };
  }

  if (kind === 'support') {
    return {
      company,
      contactEmail,
      introduction: `Need help with **${appName}**? Email us at [${contactEmail}](mailto:${contactEmail}) and we will reply as soon as possible.`,
      sections: [
        {
          id: 'faq',
          title: 'Frequently Asked Questions',
          content: `- **How do I report a bug?** Include your device model, OS version, and a short description of what happened.\n- **Where can I read the Privacy Policy?** View the [Privacy Policy](/${slug}/policy) and [Terms of Use](/${slug}/terms).`,
        },
        {
          id: 'contact',
          title: 'Contact Support',
          content: `${company}\nEmail: [${contactEmail}](mailto:${contactEmail})`,
        },
      ],
    };
  }

  return {
    company,
    contactEmail,
    lastUpdated: today,
    introduction: `Legal documents and support for **${appName}**.\n\n- [Privacy Policy](/${slug}/policy)\n- [Terms of Use](/${slug}/terms)\n- [Support](/${slug}/support)`,
    sections: [],
  };
}

export function createStarterLegalGroup(params: {
  appId: string;
  appName: string;
  slug: string;
  company: string;
  contactEmail: string;
  order: number;
  pageKinds: StarterPageKind[];
}): StoredAppLegalGroup {
  const cleanSlug = slugify(params.slug || params.appName);
  const pageConfig: Record<StarterPageKind, { id: string; label: string; title: string; route: string; hideInDirectory?: boolean }> = {
    overview: {
      id: 'overview',
      label: 'Overview',
      title: 'Legal',
      route: `/${cleanSlug}`,
      hideInDirectory: true,
    },
    policy: {
      id: 'policy',
      label: 'Privacy',
      title: 'Privacy Policy',
      route: `/${cleanSlug}/policy`,
    },
    terms: {
      id: 'terms',
      label: 'Terms',
      title: 'Terms of Use',
      route: `/${cleanSlug}/terms`,
    },
    support: {
      id: 'support',
      label: 'Support',
      title: 'Support',
      route: `/${cleanSlug}/support`,
    },
  };

  const pages: StoredAppDocumentPage[] = params.pageKinds.map((kind) => {
    const meta = pageConfig[kind];
    return {
      ...meta,
      document: createStarterDocument(
        kind,
        params.appName,
        cleanSlug,
        params.company,
        params.contactEmail
      ),
    };
  });

  return {
    id: params.appId || cleanSlug,
    appId: params.appId || cleanSlug,
    appName: params.appName,
    slug: cleanSlug,
    order: params.order,
    published: true,
    pages,
  };
}
