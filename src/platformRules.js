// platformRules.js
// Central definition of per-platform constraints.
// Keeping this separate from the component makes it trivial to add a
// new platform later — just add an entry here, nothing else changes.

export const PLATFORM_RULES = {
  twitter: {
    label: "X (Twitter)",
    color: "#1d9bf0",
    charLimit: 280,
    warnAt: 260,
    maxImages: 4,
    minImages: 0,
    allowVideo: true,
    maxHashtags: 5,
    notes: "Short and punchy. Threads are better than walls of text.",
  },
  instagram: {
    label: "Instagram",
    color: "#e1306c",
    charLimit: 2200,
    warnAt: 2000,
    maxImages: 10,
    minImages: 1,
    allowVideo: true,
    maxHashtags: 30,
    notes: "At least one image or video is required.",
  },
  linkedin: {
    label: "LinkedIn",
    color: "#0a66c2",
    charLimit: 3000,
    warnAt: 2700,
    maxImages: 9,
    minImages: 0,
    allowVideo: true,
    maxHashtags: 3,
    notes: "Professional tone. Posts over ~1300 characters get truncated behind 'see more'.",
  },
  facebook: {
    label: "Facebook",
    color: "#1877f2",
    charLimit: 63206,
    warnAt: 500,
    maxImages: 10,
    minImages: 0,
    allowVideo: true,
    maxHashtags: 10,
    notes: "Long posts are allowed, but engagement drops sharply past ~500 characters.",
  },
};

// Runs every rule for a single platform against the current draft and
// returns a structured result the UI can render directly.
export function validatePlatform(platformKey, draft) {
  const rules = PLATFORM_RULES[platformKey];
  const text = draft.text || "";
  const images = draft.images || [];
  const length = text.length;

  const errors = [];
  const warnings = [];

  if (length === 0) {
    errors.push("Post text cannot be empty.");
  }
  if (length > rules.charLimit) {
    errors.push(
      `${length - rules.charLimit} characters over the ${rules.charLimit}-character limit.`
    );
  } else if (length >= rules.warnAt) {
    warnings.push(
      `Approaching the ${rules.charLimit}-character limit (${rules.charLimit - length} left).`
    );
  }

  if (images.length > rules.maxImages) {
    errors.push(`Too many images — max ${rules.maxImages} for ${rules.label}.`);
  }
  if (images.length < rules.minImages) {
    errors.push(`${rules.label} requires at least ${rules.minImages} image.`);
  }

  const hashtagCount = (text.match(/#\w+/g) || []).length;
  if (hashtagCount > rules.maxHashtags) {
    warnings.push(
      `${hashtagCount} hashtags used — ${rules.label} posts perform best under ${rules.maxHashtags}.`
    );
  }

  return {
    length,
    remaining: rules.charLimit - length,
    percentUsed: Math.min(100, (length / rules.charLimit) * 100),
    isValid: errors.length === 0,
    errors,
    warnings,
  };
}
