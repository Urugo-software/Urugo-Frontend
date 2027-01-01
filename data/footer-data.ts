export interface FooterLinkItem {
  title: string;
  href: string;
}

export interface FooterColumn {
  title: string;
  links: FooterLinkItem[];
}

export const productColumn: FooterColumn = {
  title: "Product",
  links: [
    { title: "Properties", href: "/properties" },
    { title: "Features", href: "/features" },
    { title: "How it works", href: "/how-it-works" },
    { title: "Sign in", href: "/auth/sign-in" },
  ],
};

export const legalLinks: FooterLinkItem[] = [
  { title: "Privacy Policy", href: "/privacy" },
  { title: "Terms of Service", href: "/terms" },
];
