export interface NavLink {
  name: string;
  href: string;
  active?: boolean;
}

export interface HeaderVariantData {
  logo: string;
  logoAlt: string;
  links: NavLink[];
  button: string;
  buttonHref: string;
}

export interface HeaderSection {
  variants: {
    PaintlyHeader1: HeaderVariantData;
  };
}

export interface HeroFeatureItem {
  icon: string;
  line1: string;
  line2: string;
}

export interface HeroVariantData {
  backgroundImage: string;
  backgroundAlt: string;
  headingLine1: string;
  headingLine2Prefix: string;
  headingHighlight: string;
  descriptionLine1: string;
  descriptionLine2: string;
  primaryButton: string;
  primaryButtonHref: string;
  videoButton: string;
  videoModalTitle: string;
  videoModalDescription: string;
  videoModalCloseLabel: string;
  videoPoster: string;
  features: HeroFeatureItem[];
}

export interface HeroSection {
  variants: {
    PaintlyHero1: HeroVariantData;
  };
}

export interface AboutHighlightItem {
  icon: string;
  title: string;
  description: string;
}

export interface AboutStatItem {
  value: string;
  label: string;
}

export interface AboutVariantData {
  eyebrow: string;
  headingPrefix: string;
  headingHighlight: string;
  headingSuffix: string;
  description: string;
  secondaryDescription: string;
  image: string;
  imageAlt: string;
  experienceNumber: string;
  experienceLabel: string;
  badgeTitle: string;
  badgeSubtitle: string;
  highlights: AboutHighlightItem[];
  stats: AboutStatItem[];
  primaryButton: string;
  primaryButtonHref: string;
  secondaryButton: string;
  secondaryButtonHref: string;
}

export interface AboutSection {
  variants: {
    PaintlyAbout1: AboutVariantData;
  };
}

export interface ServiceItem {
  icon: string;
  tag: string;
  featured?: boolean;
  title: string;
  description: string;
  points: string[];
  linkText: string;
  href: string;
  image?: string;
}

export interface ServicesVariantData {
  eyebrow: string;
  headingPrefix: string;
  headingHighlight: string;
  headingSuffix: string;
  description: string;
  items: ServiceItem[];
  ctaHeading: string;
  ctaDescription: string;
  ctaButton: string;
  ctaButtonHref: string;
  ctaSecondaryButton: string;
  ctaSecondaryButtonHref: string;
}

export interface ServicesSection {
  variants: {
    PaintlyServices1: ServicesVariantData;
  };
}

export interface GalleryItem {
  id: string;
  title: string;
  category: string;
  location: string;
  duration: string;
  finish: string;
  summary: string;
  image: string;
  imageAlt: string;
  objectPosition: string;
  palette: string[];
  featured?: boolean;
}

export interface GalleryVariantData {
  eyebrow: string;
  headingPrefix: string;
  headingHighlight: string;
  headingSuffix: string;
  description: string;
  allCategory: string;
  categories: string[];
  viewProjectLabel: string;
  finishLabel: string;
  durationLabel: string;
  paletteLabel: string;
  closeModalLabel: string;
  prevModalLabel: string;
  nextModalLabel: string;
  items: GalleryItem[];
  primaryButton: string;
  primaryButtonHref: string;
  secondaryButton: string;
  secondaryButtonHref: string;
}

export interface GallerySection {
  variants: {
    PaintlyGallery1: GalleryVariantData;
  };
}

export interface ReviewRating {
  score: number;
  outOf: number;
  label: string;
  basedOn: string;
  starsLabel: string;
}

export interface ReviewBreakdownItem {
  stars: number;
  percent: number;
}

export interface ReviewHighlightItem {
  value: string;
  label: string;
}

export interface ReviewItem {
  id: string;
  name: string;
  role: string;
  service: string;
  rating: number;
  date: string;
  quote: string;
}

export interface ReviewsVariantData {
  eyebrow: string;
  headingPrefix: string;
  headingHighlight: string;
  headingSuffix: string;
  description: string;
  rating: ReviewRating;
  breakdown: ReviewBreakdownItem[];
  highlights: ReviewHighlightItem[];
  sliderLabel: string;
  prevLabel: string;
  nextLabel: string;
  selectLabel: string;
  autoplayMs: number;
  items: ReviewItem[];
  ctaHeading: string;
  ctaDescription: string;
  primaryButton: string;
  primaryButtonHref: string;
  secondaryButton: string;
  secondaryButtonHref: string;
}

export interface ReviewsSection {
  variants: {
    PaintlyReviews1: ReviewsVariantData;
  };
}

export interface FAQItem {
  id: string;
  question: string;
  answer: string;
}

export interface FAQVariantData {
  eyebrow: string;
  headingPrefix: string;
  headingHighlight: string;
  headingSuffix: string;
  description: string;
  items: FAQItem[];
  supportTitle: string;
  supportDescription: string;
  supportButton: string;
  supportButtonHref: string;
}

export interface FAQSection {
  variants: {
    PaintlyFAQ1: FAQVariantData;
  };
}

export interface ContactInfoItem {
  icon: string;
  label: string;
  value: string;
  href?: string;
}

export interface ContactTextField {
  label: string;
  placeholder: string;
}

export interface ContactSelectField extends ContactTextField {
  options: string[];
}

export interface ContactFormFields {
  name: ContactTextField;
  email: ContactTextField;
  phone: ContactTextField;
  service: ContactSelectField;
  message: ContactTextField;
}

export interface ContactFormErrors {
  required: string;
  email: string;
  submit: string;
}

export interface ContactFormSuccess {
  title: string;
  description: string;
  button: string;
}

export interface ContactFormData {
  title: string;
  subtitle: string;
  fields: ContactFormFields;
  submit: string;
  sending: string;
  privacyNote: string;
  errors: ContactFormErrors;
  success: ContactFormSuccess;
}

export interface ContactVariantData {
  eyebrow: string;
  headingPrefix: string;
  headingHighlight: string;
  headingSuffix: string;
  description: string;
  info: ContactInfoItem[];
  badge: string;
  form: ContactFormData;
}

export interface ContactSection {
  variants: {
    PaintlyContact1: ContactVariantData;
  };
}

export interface FooterLink {
  name: string;
  href: string;
}

export interface FooterColumn {
  title: string;
  links: FooterLink[];
}

export interface FooterContactItem {
  icon: string;
  label: string;
  value: string;
  href?: string;
}

export interface FooterSocialItem {
  name: string;
  icon: string;
  href: string;
}

export interface FooterCta {
  headingPrefix: string;
  headingHighlight: string;
  headingSuffix: string;
  description: string;
  primaryButton: string;
  primaryButtonHref: string;
  secondaryButton: string;
  secondaryButtonHref: string;
}

export interface FooterPoweredBy {
  prefix: string;
  name: string;
  href: string;
}

export interface FooterBottomBar {
  copyright: string;
  poweredBy?: FooterPoweredBy;
  links: FooterLink[];
  backToTopLabel: string;
}

export interface FooterVariantData {
  logo: string;
  logoAlt: string;
  logoHref: string;
  tagline: string;
  description: string;
  cta: FooterCta;
  columns: FooterColumn[];
  contactTitle: string;
  contact: FooterContactItem[];
  socialTitle: string;
  social: FooterSocialItem[];
  bottomBar: FooterBottomBar;
}

export interface FooterSection {
  variants: {
    PaintlyFooter1: FooterVariantData;
  };
}

export interface SiteSections {
  Header: HeaderSection;
  Hero: HeroSection;
  About: AboutSection;
  Services: ServicesSection;
  Gallery: GallerySection;
  Reviews: ReviewsSection;
  FAQ: FAQSection;
  Contact: ContactSection;
  Footer: FooterSection;
}

export interface SiteMetadata {
  title: string;
  description: string;
}

export interface PaintlySiteData {
  metadata: SiteMetadata;
  sections: SiteSections;
}

export interface ContentData {
  Paintly: PaintlySiteData;
}