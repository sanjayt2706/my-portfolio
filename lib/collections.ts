// Single source of truth for every editable collection.
// The admin forms, the admin API and the public data loaders all read this file.

export type FieldType =
  | "text" | "textarea" | "markdown" | "number" | "boolean" | "select"
  | "tags" | "list" | "url" | "date" | "image" | "images" | "video" | "file"
  | "sections"; // home page builder: ordered [{ key, on }] (lib/home.ts)

export type Field = {
  name: string;
  label: string;
  type: FieldType;
  options?: string[];
  required?: boolean;
  help?: string;
  accept?: string;
};

export type CollectionDef = {
  key: string;
  label: string;
  singular: string;
  singleton?: boolean;
  titleField: string;
  subtitleField?: string;
  thumbField?: string;
  fields: Field[];
  publicReadable?: boolean; // false = admin only (enquiries)
};

const base: Field[] = [
  { name: "order", label: "Order (lower shows first)", type: "number" },
  { name: "featured", label: "Featured (show on Home)", type: "boolean" },
  { name: "status", label: "Status", type: "select", options: ["published", "draft"] },
];

export const COLLECTIONS: CollectionDef[] = [
  {
    key: "settings",
    label: "Site settings",
    singular: "Settings",
    singleton: true,
    titleField: "name",
    fields: [
      { name: "name", label: "Full name", type: "text", required: true },
      { name: "wordmark", label: "Wordmark (header)", type: "text" },
      { name: "role", label: "Role headline", type: "text" },
      { name: "heroTitle", label: "Hero H1 (use | for a line break)", type: "text" },
      { name: "heroSub", label: "Hero supporting line (glyphs: [plus] [atom] [pinwheel] [burst] [clover] [spark] [ring] [quad] [dots] [globe])", type: "textarea" },
      { name: "heroWords", label: "Rotating last word of the hero (one per line)", type: "list" },
      { name: "heroCharacter", label: "Hero character image (cut-out PNG/WebP)", type: "image" },
      { name: "avatarMark", label: "Header round avatar", type: "image" },
      { name: "badge", label: "Rotating hero badge text", type: "text" },
      { name: "wave", label: "Wave text items (one per line)", type: "list" },
      { name: "statementText", label: "Big statement (*highlighted words*, [glyph])", type: "textarea" },
      { name: "statementSub", label: "Statement small line (use · to separate)", type: "text" },
      { name: "aboutTitle", label: "About block title", type: "text" },
      { name: "aboutParagraphs", label: "About paragraphs (one per line, [glyph] allowed)", type: "list" },
      { name: "aboutImages", label: "About block images (crossfade on scroll)", type: "images" },
      { name: "statsTitle", label: "Stats headline (use | for line break)", type: "text" },
      { name: "statsText", label: "Stats paragraph ([glyph] allowed)", type: "textarea" },
      { name: "statsImage", label: "Stats section image (cut-out)", type: "image" },
      { name: "menuImage", label: "Menu overlay image", type: "image" },
      { name: "footerCharacter", label: "Footer standing character", type: "image" },
      { name: "availability", label: "Availability badge", type: "text" },
      { name: "location", label: "Location", type: "text" },
      { name: "timezone", label: "Timezone label", type: "text" },
      { name: "bioShort", label: "Short bio (intro panel)", type: "textarea" },
      { name: "bioLong", label: "Long bio (About page)", type: "markdown" },
      { name: "portraits", label: "Intro panel images (swap on click/hover)", type: "images" },
      { name: "stats", label: "Stats strip (one per line: value | label)", type: "list" },
      { name: "workedWith", label: "Worked with / orgs (one per line: Name | link)", type: "list" },
      { name: "currently", label: "Currently (one per line: Label | text)", type: "list" },
      { name: "statement", label: "Footer statement (use / to split)", type: "text" },
      { name: "email", label: "Email", type: "text" },
      { name: "phone", label: "Phone", type: "text" },
      { name: "github", label: "GitHub URL", type: "url" },
      { name: "linkedin", label: "LinkedIn URL", type: "url" },
      { name: "leetcode", label: "LeetCode URL", type: "url" },
      { name: "instagram", label: "Instagram URL", type: "url" },
      { name: "resume", label: "Resume PDF", type: "file", accept: "application/pdf" },
      { name: "homeSections", label: "Home page sections (drag to reorder, switch off to hide)", type: "sections" },
      { name: "showVideo", label: "Show the Video page", type: "boolean" },
      { name: "showPhotos", label: "Show Photography page + Home strip", type: "boolean" },
      { name: "seoDescription", label: "SEO description", type: "textarea" },
    ],
  },
  {
    key: "projects",
    label: "Projects",
    singular: "Project",
    titleField: "title",
    subtitleField: "year",
    thumbField: "cover",
    fields: [
      { name: "title", label: "Title", type: "text", required: true },
      { name: "slug", label: "URL slug", type: "text", required: true, help: "lowercase-with-dashes" },
      { name: "year", label: "Year", type: "text" },
      { name: "type", label: "Type", type: "select", options: ["Client", "Personal", "Academic", "Team", "Hackathon", "Internship"] },
      { name: "categories", label: "Filter categories", type: "tags", help: "Backend, Full-stack, AI, Websites" },
      { name: "oneLiner", label: "One-liner", type: "text" },
      { name: "role", label: "My role", type: "text" },
      { name: "stack", label: "Stack", type: "tags" },
      { name: "highlights", label: "Highlights (one per line)", type: "list" },
      { name: "body", label: "Case study (markdown)", type: "markdown" },
      { name: "cover", label: "Cover image (16:10)", type: "image" },
      { name: "preview", label: "Preview video (short, muted loop)", type: "video" },
      { name: "video", label: "Full video (plays with sound)", type: "video" },
      { name: "gallery", label: "Gallery", type: "images" },
      { name: "live", label: "Live URL", type: "url" },
      { name: "github", label: "Main GitHub repo URL", type: "url" },
      { name: "repos", label: "All repos (one per line: Label | URL)", type: "list" },
      { name: "seoTitle", label: "SEO title (defaults to the project title)", type: "text", help: "~60 characters" },
      { name: "seoDescription", label: "SEO description (defaults to the one-liner)", type: "textarea", help: "~155 characters" },
      { name: "ogImage", label: "Social share image override (1200×630)", type: "image", help: "Leave empty to auto-generate one from the title and cover" },
      ...base,
    ],
  },
  {
    key: "capabilities",
    label: "Capabilities (What I build)",
    singular: "Capability",
    titleField: "title",
    thumbField: "image",
    fields: [
      { name: "title", label: "Title", type: "text", required: true },
      { name: "glyph", label: "Glyph", type: "select", options: ["burst", "plus", "clover", "spark", "ring", "atom", "pinwheel", "dots", "play", "quad", "asterisk", "globe"] },
      { name: "description", label: "Description", type: "textarea" },
      { name: "tags", label: "Tags", type: "tags" },
      { name: "image", label: "Character image (cut-out)", type: "image" },
      ...base,
    ],
  },
  {
    key: "videos",
    label: "Video editing",
    singular: "Video",
    titleField: "title",
    subtitleField: "category",
    thumbField: "poster",
    fields: [
      { name: "title", label: "Title", type: "text", required: true },
      { name: "category", label: "Category", type: "select", options: ["Reel", "Short film", "Ad", "Music video", "Event", "YouTube", "Promo"] },
      { name: "client", label: "Client", type: "text" },
      { name: "roles", label: "My roles", type: "tags", help: "Edit, Colour, Sound, Motion" },
      { name: "software", label: "Software", type: "tags" },
      { name: "year", label: "Year", type: "text" },
      { name: "aspect", label: "Aspect", type: "select", options: ["16:9", "9:16", "1:1", "4:5", "2:1", "21:9"] },
      { name: "duration", label: "Duration (e.g. 0:22)", type: "text" },
      { name: "poster", label: "Poster image", type: "image" },
      { name: "preview", label: "Preview (5s muted loop)", type: "video" },
      { name: "src", label: "Full video (original quality)", type: "video", required: true },
      ...base,
    ],
  },
  {
    key: "photos",
    label: "Photography",
    singular: "Photo",
    titleField: "title",
    subtitleField: "category",
    thumbField: "src",
    fields: [
      { name: "title", label: "Title", type: "text" },
      { name: "src", label: "Photo (original)", type: "image", required: true },
      { name: "category", label: "Category", type: "select", options: ["Portrait", "Street", "Event", "Nature", "Product", "Architecture"] },
      { name: "location", label: "Location", type: "text" },
      { name: "camera", label: "Camera · lens · settings", type: "text" },
      { name: "year", label: "Year", type: "text" },
      ...base,
    ],
  },
  {
    key: "certifications",
    label: "Certifications",
    singular: "Certification",
    titleField: "title",
    subtitleField: "issuer",
    thumbField: "thumb",
    fields: [
      { name: "title", label: "Title", type: "text", required: true },
      { name: "issuer", label: "Issuer", type: "text" },
      { name: "kind", label: "Kind", type: "select", options: ["Course", "Workshop", "Hackathon", "Job simulation", "Award"] },
      { name: "date", label: "Date (e.g. Oct 2025)", type: "text" },
      { name: "credentialUrl", label: "Verify URL", type: "url" },
      { name: "credentialId", label: "Credential ID", type: "text" },
      { name: "thumb", label: "Thumbnail image", type: "image" },
      { name: "file", label: "Certificate PDF", type: "file", accept: "application/pdf" },
      ...base,
    ],
  },
  {
    key: "skills",
    label: "Skills",
    singular: "Skill group",
    titleField: "group",
    fields: [
      { name: "group", label: "Group name", type: "text", required: true },
      { name: "summary", label: "One-line summary", type: "text" },
      { name: "items", label: "Items (one per line: Name | daily/comfortable/familiar)", type: "list" },
      ...base,
    ],
  },
  {
    key: "education",
    label: "Education",
    singular: "Education entry",
    titleField: "level",
    subtitleField: "period",
    fields: [
      { name: "level", label: "Level / degree", type: "text", required: true },
      { name: "institution", label: "Institution", type: "text" },
      { name: "board", label: "Board / university", type: "text" },
      { name: "period", label: "Period", type: "text" },
      { name: "score", label: "Score", type: "text" },
      { name: "highlights", label: "Highlights (one per line)", type: "list" },
      ...base,
    ],
  },
  {
    key: "experience",
    label: "Experience & leadership",
    singular: "Experience",
    titleField: "role",
    subtitleField: "org",
    thumbField: "image",
    fields: [
      { name: "role", label: "Role", type: "text", required: true },
      { name: "org", label: "Organisation", type: "text" },
      { name: "period", label: "Period", type: "text" },
      { name: "kind", label: "Kind", type: "select", options: ["Work", "Freelance", "Leadership", "Internship"] },
      { name: "bullets", label: "Bullets (one per line)", type: "list" },
      { name: "image", label: "Image", type: "image" },
      { name: "logo", label: "Logo", type: "image" },
      { name: "link", label: "Link", type: "url" },
      ...base,
    ],
  },
  {
    key: "sites",
    label: "Live websites",
    singular: "Website",
    titleField: "name",
    subtitleField: "url",
    thumbField: "screenshot",
    fields: [
      { name: "name", label: "Name", type: "text", required: true },
      { name: "url", label: "URL", type: "url", required: true },
      { name: "client", label: "Client", type: "text" },
      { name: "year", label: "Year", type: "text" },
      { name: "roles", label: "Roles", type: "tags" },
      { name: "stack", label: "Stack", type: "tags" },
      { name: "screenshot", label: "Screenshot (tall, full page)", type: "image" },
      { name: "live", label: "Currently live", type: "boolean" },
      ...base,
    ],
  },
  {
    key: "reports",
    label: "Project reports",
    singular: "Report",
    titleField: "title",
    subtitleField: "kind",
    thumbField: "cover",
    fields: [
      { name: "title", label: "Title", type: "text", required: true },
      { name: "kind", label: "Kind", type: "select", options: ["Major project", "Mini project", "Internship", "Seminar", "Paper"] },
      { name: "year", label: "Year", type: "text" },
      { name: "team", label: "Team (comma separated)", type: "tags" },
      { name: "guide", label: "Guide", type: "text" },
      { name: "abstract", label: "Abstract", type: "textarea" },
      { name: "pdf", label: "Report PDF", type: "file", accept: "application/pdf" },
      { name: "cover", label: "Cover image", type: "image" },
      { name: "projectSlug", label: "Linked project slug", type: "text" },
      ...base,
    ],
  },
  {
    key: "enquiries",
    label: "Enquiries",
    singular: "Enquiry",
    titleField: "name",
    subtitleField: "type",
    publicReadable: false,
    fields: [
      { name: "name", label: "Name", type: "text" },
      { name: "email", label: "Email", type: "text" },
      { name: "phone", label: "Phone", type: "text" },
      { name: "type", label: "Enquiry type", type: "text" },
      { name: "company", label: "Company", type: "text" },
      { name: "budget", label: "Budget", type: "text" },
      { name: "timeline", label: "Timeline", type: "text" },
      { name: "message", label: "Message", type: "textarea" },
      { name: "status", label: "Status", type: "select", options: ["new", "replied", "closed"] },
      { name: "notes", label: "Private notes", type: "textarea" },
    ],
  },
];

export const getDef = (key: string) => COLLECTIONS.find((c) => c.key === key);
