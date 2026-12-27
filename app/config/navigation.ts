/**
 * Site-wide navigation configuration.
 *
 * Header, Footer and MenuOverlay all read from here. Only routes that exist
 * belong in these lists — the old Offers / Resources / Legal entries pointed
 * at pages that were never built and 404'd.
 */

export type NavLink = {
  name: string;
  href: string;
};

/** Primary navigation (header + menu) */
export const primaryNav: NavLink[] = [
  { name: "Work", href: "/projects" },
  { name: "Process", href: "/process" },
  { name: "Studio", href: "/about" },
  { name: "Contact", href: "/contact" },
];

/** Full page list (menu overlay + footer) */
export const footerPages: NavLink[] = [{ name: "Home", href: "/" }, ...primaryNav];

/** What the studio does — shown in the menu and footer */
export const services: NavLink[] = [
  { name: "Architecture", href: "/projects" },
  { name: "Interior design", href: "/projects" },
  { name: "Modular kitchens", href: "/projects" },
  { name: "Landscape design", href: "/projects" },
];

/** @deprecated kept for older imports; use `services`. */
export const footerProjects = services;

/** External social network links */
export const socialNetworks: NavLink[] = [
  { name: "Instagram", href: "https://instagram.com/ad.rsdesignstudio" },
];

/** @deprecated no resource pages exist yet. */
export const resourceLinks: NavLink[] = [];

/** @deprecated no legal pages exist yet. */
export const legalLinks: NavLink[] = [];

/** Studio contact details — one source for header, menu, footer and contact page. */
export const studio = {
  name: "Ad.Rs Design Studio",
  founded: 2017,
  addressLines: ["A-344, New Minal Residency", "J.K. Road, Bhopal – 21", "Madhya Pradesh, India"],
  email: "adrsdesignstudio@gmail.com",
  phones: [
    { label: "+91 94065 57292", href: "tel:+919406557292" },
    { label: "+91 94065 41910", href: "tel:+919406541910" },
  ],
  instagram: { handle: "@ad.rsdesignstudio", href: "https://instagram.com/ad.rsdesignstudio" },
  mapsHref: "https://maps.google.com/?q=New+Minal+Residency+J.K.+Road+Bhopal",
} as const;
