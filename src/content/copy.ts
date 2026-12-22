/**
 * Page copy, taken verbatim from the PRD where the PRD supplies it.
 *
 * `pending` marks concept copy that the PRD lists as needing family (or legal)
 * approval. It may be shown on staging. Before launch it must be approved,
 * or removed by the CMS approval workflow (M2).
 */

export const home = {
  /**
   * "Her Legacy in Action" (Figma: Charitable Impact), right under the hero.
   * Charitable-purpose wording: shown to visitors only when the
   * `impactSectionEnabled` launch flag is on (family, counsel, processor).
   */
  impact: {
    eyebrow: "Charitable Impact",
    titleLine1: "Her Legacy",
    titleLine2: "in Action",
    body: "This is the heart of the Comfort Kwaw Memorial Fund. Every gift becomes real help for deserving individuals and families facing difficult medical circumstances, and every initiative carries her kindness further.",
    ctaLabel: "See all charitable initiatives",
    activitiesTitle: "Ongoing charitable activities",
    activitiesBody: "Updated as each initiative develops.",
    activitiesCta: "View All Activities",
  },
  remembering: {
    eyebrow: "Remembering Comfort",
    title: "A Life of Love. A Legacy That Lives On.", // client notes §1
    body: "Comfort Kwaw was a loving mother, a teacher, a giver and a source of strength to those around her. Her kindness, wisdom and generosity touched many lives, and her teachings continue to live within those who knew and loved her.",
    cta: { label: "Discover Her Story", href: "/her-life" },
  },
  legacy: {
    eyebrow: "Her Eternal Legacy",
    title: "The Legacy She Left Behind", // client notes §3
    body: "This platform is dedicated to celebrating her life, preserving her memory and carrying forward the values she lived by. Though she is no longer physically with us, her love remains, her teachings endure, and her legacy continues.",
    cta: { label: "Explore Her Legacy", href: "/legacy" },
  },
  purpose: {
    eyebrow: "Purpose of Contributions",
    title: "How Contributions Support Her Legacy", // client notes §6
    /**
     * Shown only when flags.missionCopyApproved is true: the family still has
     * to approve the fund's final purposes (client notes, before publishing).
     */
    body: "Contributions to the Comfort Kwaw Memorial Fund are intended to support the preservation of her memory and the development of memorial initiatives approved by the family. The family is committed to responsible administration of contributions in accordance with the fund’s established purposes.",
    cta: { label: "About the Memorial Fund", href: "/memorial-fund" },
  },
  honor: {
    title: "Honor Her Legacy", // client notes §11
    body: "Every contribution is an expression of remembrance. There is no obligation to contribute. Your prayers, memories, words of encouragement and expressions of love are equally appreciated.",
    cta: "Honor Her Legacy",
  },
  memories: {
    title: "Memories That Live Forever", // client notes §9
    body: "Every person who knew Comfort Kwaw carries a unique memory of her. We invite family, friends, former students, colleagues and loved ones to share their personal memories and tributes.",
    empty: "Messages of love and remembrance will appear here.",
    cta: { label: "Share Your Memory", href: "/tributes#share" },
  },
  gallery: {
    title: "A Life Remembered Through Moments", // client notes §10
    body: "Every photograph tells a story. Every memory holds a part of her life.",
    empty: "Photographs and memories will be added with the family’s permission.",
    cta: { label: "Explore the Memorial Gallery", href: "/gallery" },
  },
  finalCta: {
    title: "Forever Loved. Forever Remembered.", // client notes §16
    body: "Gone from our sight, but forever in our hearts.",
  },
} as const;

/** Homepage hero lines (client notes §1). */
export const heroCopy = {
  eyebrow: "In Loving Memory of Comfort Kwaw",
  lead: "An Eternal Legacy",
  // Figma home page (node 18:202, 18:216). The motto moved to the closing call to action.
  body: "Her love remains in our hearts. Her kindness lives in our memories. Her legacy continues through generations.",
  quote: ["Forever Comfort.", "Forever loved.", "Forever remembered."],
} as const;

/** Her Values & Legacy (client notes §3). */
export const legacyPage = {
  title: "The Legacy She Left Behind",
  opening:
    "Comfort Kwaw’s greatest legacy lives in the hearts of those she loved, the people she taught and the lives she influenced.",
  /** No longer shown: the page now lists her values. Kept so saved CMS content still loads. */
  story:
    "Comfort Kwaw was deeply loved and will always hold a special place in the hearts of her family and those who knew her. We remember her with gratitude, honor her with love, and cherish the moments that made her life so meaningful.",
  closing: "These values remain the foundation of the legacy we seek to preserve and carry forward in her name.",
} as const;

export const legacyValues = [
  { name: "Love", text: "She believed in loving others and taught her family to approach the world with compassion." },
  { name: "Kindness", text: "She understood the importance of treating people with care, dignity and respect." },
  { name: "Generosity", text: "She was a giver who understood the value of sharing with others." },
  {
    name: "Education and Wisdom",
    text: "As a teacher, she believed in the power of knowledge, guidance and lifelong learning.",
  },
  { name: "Family", text: "She was a source of protection, encouragement and strength to her family." },
  { name: "Respect", text: "She taught those around her to honor others, regardless of their circumstances." },
] as const;

/** Her Life & Story (client notes §2), with the son's letter (§7) and the family's message (§8). */
export const herLifePage = {
  eyebrow: "Her Life & Story",
  title: "The Life of Comfort Kwaw",
  subtitle: "A remarkable mother whose love reached beyond her family.",
  /*
   * Her story (client notes §2), in the client's words, grouped into short
   * chapters so the page can show it in sections rather than one block.
   */
  lead: "Comfort Kwaw was a mother whose life was defined by love, kindness, generosity and devotion to others.",
  chaptersEyebrow: "Her Story",
  chaptersTitle: "A Life Defined by Love",
  chapters: [
    {
      title: "A Mother",
      text: "As a mother, she provided guidance, protection and encouragement. She taught her children to see the world with compassion, to respect others and to understand the importance of kindness.",
    },
    {
      title: "A Teacher",
      text: "As a teacher, she shared wisdom and instilled values that extended beyond the classroom and into the lives of those around her.",
    },
    {
      title: "A Giver",
      text: "She believed in treating everyone with dignity, honoring others and giving whenever possible. Her generosity was not simply something she practiced; it was part of who she was.",
    },
    {
      title: "A Lasting Influence",
      text: "Her influence extended beyond her immediate family. Through her words, actions and relationships, she left memories and lessons that will continue to shape generations.",
    },
  ],
  /** The home page's "Her Life & Story" excerpt: the first two paragraphs of her story and its closing line. */
  homeExcerpt: [
    "Comfort Kwaw was a mother whose life was defined by love, kindness, generosity and devotion to others.",
    "As a mother, she provided guidance, protection and encouragement. As a teacher, she shared wisdom and instilled values that extended beyond the classroom and into the lives of those around her.",
    "Her story is not simply about the life she lived, but about the love she gave and the lives she touched.",
  ],
  quote: "Her story is not simply about the life she lived, but about the love she gave and the lives she touched.",
  quoteCaption:
    "Through this memorial, we preserve her story so that even those who never had the privilege of meeting her may come to know the remarkable woman she was.",
  son: {
    eyebrow: "A Personal Message from Her Son",
    title: "To My Mother, With Love",
    paragraphs: [
      "Every time I wake up in the morning, I look for my mom. I find myself wondering where she could be.",
      "I love her so much that I sometimes forgot just how much I loved her.",
      "She was the one I could talk to. She understood me, protected me and gave me strength. She helped me walk through life’s journey and taught me so much about the world.",
      "She was a teacher to everyone, but she was my greatest teacher.",
      "She taught me to love everybody, to be kind to everybody and to honor everyone. She was a giver, and everyone who knew her knew her kindness.",
      "Sometimes I could not understand her words, but she continued to advise me, guide me and teach me.",
      "This memorial is one of the ways I hope to preserve her memory, her teachings and everything she represented.",
      "I want generations who never had the opportunity to meet her to know who she was.",
      "I want her name to live on.",
      "I want her love to continue.",
      "I love you, Mommy.",
    ],
    signature: "William Douglas Kwaw",
    signatureNote: "Your loving son",
  },
  family: {
    eyebrow: "A Message from the Family",
    title: "A Message from the Kwaw Family",
    paragraphs: [
      "The loss of Comfort Kwaw has left a profound absence in our family.",
      "As we remember her life, we are reminded of the love she shared, the wisdom she offered and the countless ways she touched our lives.",
      "We established this memorial as a lasting tribute to the mother we knew, loved and will forever cherish.",
      "We extend our sincere appreciation to everyone who has stood with our family, offered words of encouragement, shared memories and supported us during this difficult season.",
      "We invite you to join us in remembering her life and preserving her legacy.",
      "May the love she shared continue to live through us and through generations to come.",
    ],
    signoff: "With love and gratitude,",
    signature: "The Kwaw Family",
  },
} as const;

/** About the Memorial Fund (§4), Mission and Vision (§5) and Purpose of Contributions (§6). */
export const memorialFundPage = {
  eyebrow: "About the Memorial Fund",
  title: "The Comfort Kwaw Memorial Fund",
  subtitle: "Preserving a Life. Honoring a Legacy. Inspiring Generations.",
  about: [
    "The Comfort Kwaw Memorial Fund was established in loving memory of Comfort Kwaw to honor her life, preserve her memory and support the continuation of her legacy.",
    "It represents the family’s commitment to ensuring that her name, values, teachings and influence are remembered beyond her lifetime.",
    "The fund provides an opportunity for family, friends, loved ones and individuals around the world to participate in honoring her memory.",
    "Our vision is to build a lasting legacy that reflects the love, kindness, generosity and wisdom that defined her life. This is more than a memorial. It is a commitment to remembrance, continuity and the preservation of everything she represented.",
  ],
  aboutEyebrow: "Why the Fund Exists",
  aboutTitle: "More Than a Memorial",
  pillarsEyebrow: "What Guides Us",
  mission:
    "To honor the life of Comfort Kwaw by preserving her memory, celebrating her values and supporting meaningful initiatives that reflect the principles she lived by.",
  vision:
    "To establish an enduring legacy that carries her name, teachings and values across generations and geographical boundaries.",
  commitment:
    "To remember her with dignity, preserve her story with authenticity and administer the memorial fund with responsibility, integrity and respect for her memory.",
  purpose: {
    title: "How Contributions Support Her Legacy",
    intro:
      "Contributions to the Comfort Kwaw Memorial Fund are intended to support the preservation of her memory and the development of memorial initiatives approved by the family.",
    listIntro: "The proposed objectives include:",
    objectives: [
      "Preservation of her life story, photographs, records and personal memories.",
      "Memorial arrangements and commemorative activities.",
      "Establishment and maintenance of lasting memorials in her honor.",
      "Preservation of her teachings, values and family history.",
      "Development of future legacy initiatives in her name.",
      "Long-term administration and preservation of the memorial fund.",
    ],
    eyebrow: "Purpose of Contributions",
    closing: [
      "The family is committed to responsible administration of contributions in accordance with the fund’s established purposes.",
      "As memorial initiatives are developed and approved, relevant updates may be shared through this platform.",
    ],
  },
} as const;

/** Honor Her Legacy (§11), International Contributions (§12) and Privacy & Transparency (§13). */
export const honorPage = {
  title: "Honor Her Legacy",
  subtitle: "Every contribution is an expression of remembrance.",
  intro: [
    "The Comfort Kwaw Memorial Fund welcomes voluntary contributions from individuals, families, friends and organizations around the world who wish to participate in honoring her memory.",
    "Contributions support the established purposes of the memorial fund and the preservation of her legacy.",
    "There is no obligation to contribute. Your prayers, memories, words of encouragement and expressions of love are equally appreciated.",
  ],
  makeTitle: "Make a Contribution",
  anonymous: "Contributors may choose to remain anonymous publicly.",
  international: {
    title: "A Legacy Without Borders",
    paragraphs: [
      "Comfort Kwaw’s memory extends beyond geographical boundaries.",
      "We aim to make participation accessible to family, friends and loved ones across the world.",
    ],
    optionsIntro: "Payment options may include:",
    options: [
      "Debit and credit cards",
      "Mobile money",
      "Local bank transfers",
      "International wire transfers",
      "Other approved payment methods",
    ],
    note: "Available payment methods may vary depending on your country and payment provider.",
    help: "For assistance with international contributions, please contact us.",
  },
  privacy: {
    title: "Privacy, Responsibility and Transparency",
    paragraphs: [
      "We respect the privacy of every contributor.",
      "Contributors may choose whether their names appear publicly or remain anonymous.",
      "Personal and payment information will be handled in accordance with the applicable privacy policy and legal requirements.",
      "The Comfort Kwaw Memorial Fund is a memorial initiative established to honor the life and legacy of Comfort Kwaw.",
      "Contributions are voluntary and are intended to support the fund’s stated purposes.",
      "Contributions should not be assumed to qualify for charitable tax deductions.",
      "For questions regarding contributions, administration or the purposes of the memorial fund, please contact the fund administration.",
    ],
  },
  otherWays: {
    title: "Other Ways to Give",
    paragraphs: [
      "Alternative contribution arrangements may be available through bank transfers, mobile money, checks and other approved payment methods.",
      "For assistance with alternative payment arrangements, please contact the memorial fund administration.",
    ],
  },
} as const;

/** Contribution Confirmation (client notes §14). */
export const confirmationCopy = {
  title: "Thank You for Honoring Her Legacy",
  received: "Your contribution has been received.",
  paragraphs: [
    "On behalf of the Kwaw family, we sincerely appreciate your kindness and your participation in preserving the memory of Comfort Kwaw.",
    "Your support is a meaningful expression of love and remembrance.",
    "May her legacy continue to live through the lives she touched and the generations that follow.",
  ],
  signoff: "With heartfelt gratitude,",
  signature: "The Comfort Kwaw Memorial Fund",
} as const;

/** PRD §9.6 payment display copy. */
export const paymentCopy = {
  currencyLabel: "Choose your currency",
  currencyHelp:
    "Select the currency you would like to pay in. Your bank or card issuer may apply its own exchange rate or fees.",
  globalWelcome: "Wherever you are in the world, you are welcome to honor the memory of Comfort Kwaw.",
  amountLabel: "Choose an amount to honor Comfort Kwaw",
  customAmount: "Enter your amount",
  fxNote:
    "The amount shown is the amount requested in your selected currency. Your bank may apply conversion or international transaction charges.",
  notYetOpen:
    "Online contributions will open once the fund’s legal and payment arrangements are confirmed. Thank you for your patience and kindness.",
} as const;

export const memoriesPage = {
  title: "Memories That Live Forever", // client notes §9
  intro: [
    "Every person who knew Comfort Kwaw carries a unique memory of her.",
    "Whether it was a conversation, a moment of kindness, a lesson she taught or an experience you shared, your memory is part of her story.",
    "We invite family, friends, former students, colleagues and loved ones to share their personal memories and tributes.",
    "Together, we can preserve the moments that made her life meaningful and ensure that her story continues to be told.",
  ],
  review: "All submissions are subject to review before publication.",
  moderation:
    "Messages and photographs are reviewed before publication. Please share only content you have permission to post. We may decline content that is abusive, misleading, private, or inappropriate.",
  notYetOpen: "Memory sharing will open soon. Thank you for your patience as the family prepares this space.",
  share: {
    eyebrow: "Share Your Memories",
    title: "Have a memory of Comfort?",
    body: "A conversation, a lesson or a moment of kindness: your memory is part of her story. Every tribute is reviewed by the family before it appears.",
    button: "Share Your Memory",
    dialogTitle: "Share Your Memory",
  },
  wall: {
    eyebrow: "Shared With Love",
    title: "Tributes From Loved Ones",
  },
} as const;

export const galleryPage = {
  title: "A Life Remembered Through Moments", // client notes §10
  intro: [
    "Every photograph tells a story. Every memory holds a part of her life.",
    "Explore a collection of photographs, videos and cherished moments celebrating the life of Comfort Kwaw.",
    "Through these memories, we remember her smile, her presence, her relationships and the beautiful moments she shared with those she loved.",
  ],
  closing: "Gone from our sight, but forever in our hearts.",
  share: {
    eyebrow: "Share Your Memories",
    title: "Have a photograph of Comfort?",
    body: "Share your cherished moments with her and help us keep her memory alive. Every photograph is reviewed by the family before it appears.",
    button: "Share Your Photos",
    notYetOpen: "Photo sharing will open soon. Thank you for your patience.",
  },
  family: { eyebrow: "From the Kwaw Family", title: "Family Photographs" },
  shared: {
    eyebrow: "Shared With Love",
    title: "Memories From Loved Ones",
    body: "Photographs shared by family, friends and all those whose lives she touched.",
    empty: "Photographs shared by loved ones will appear here after the family has reviewed them.",
  },
} as const;

export const contactPage = {
  title: "Get in Touch", // client notes §15
  intro: "We welcome your questions, memories, suggestions and expressions of support.",
  topicsIntro: "Please contact us for assistance regarding:",
  topics: [
    "Memorial fund contributions",
    "International payment arrangements",
    "Tributes and memories",
    "Memorial initiatives",
    "General inquiries",
  ],
  formTitle: "Send a Message",
  formIntro: "Fill in the form and a member of the family or the fund administration will reply by email.",
  helpTitle: "How We Can Help",
  otherWaysTitle: "Other Ways to Take Part",
  otherWays: [
    { title: "Honor Her Legacy", text: "Make a contribution to the memorial fund.", href: "/honor" },
    { title: "Share a Memory", text: "Leave a tribute for the family.", href: "/tributes#share" },
    { title: "Share a Photograph", text: "Add a photograph to the gallery.", href: "/gallery#share" },
  ],
  closingTitle: "Comfort Kwaw Memorial Fund",
  closing: "Preserving Her Memory. Continuing Her Legacy.",
  notYetOpen: "The contact form will open soon. Thank you for your patience.",
} as const;

/**
 * SAMPLE figures, agreed with the client as placeholders: staff replace them
 * with verified numbers in the admin before "Impact section approved" is
 * switched on (docs/launch-checklist.md). Only "7 initiatives" is a real count.
 */
export const impactStats = [
  { value: "7", label: "Charitable initiatives", note: "Programmes launched in her name" },
  { value: "3", label: "Countries served", note: "Communities reached by the Fund" },
  { value: "250+", label: "People supported", note: "Individuals and families helped" },
  { value: "12", label: "Completed projects", note: "Initiatives fully delivered" },
];

/** The charitable-initiatives pages. "Our Legacy Continues" is the client's wording (21 Dec 2026). */
export const initiativesPage = {
  title: "Charitable initiatives",
  intro:
    "Each initiative carries her kindness into a different part of people’s lives. Choose one to see its projects, progress updates and impact reports.",
  empty: "Initiatives will be shared here as they begin.",
  legacy: {
    eyebrow: "Our Legacy Continues",
    body: "Our commitment to making a difference extends beyond our current initiatives. As the Comfort Kwaw Memorial Fund grows, new charitable programmes and projects will be introduced to address emerging needs, transform communities and touch more lives across the world.",
    line1: "More Projects to Come. More Lives to Touch.",
    line2: "One Mother. One Legacy. Countless Lives Touched.",
  },
  /*
   * "Support this initiative" wording: the donor's choice is recorded as a
   * preference, not a restricted gift. Counsel must approve this wording
   * before launch (docs/launch-checklist.md).
   */
  support: {
    button: "Support this initiative",
    checkoutNote: (name: string) =>
      `You’re supporting ${name}. We’ll record it as your preferred initiative for this gift.`,
    remove: "Give without choosing an initiative",
  },
} as const;
