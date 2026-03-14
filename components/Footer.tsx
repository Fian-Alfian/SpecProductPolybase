import Link from "next/link";
import Image from "next/image";

const footerSections = [
  {
    title: "Database",
    links: [
      { label: "Browse Materials", to: "/catalog" },
      { label: "Supplier Index", to: "/suppliers" },
      { label: "Submit Data", to: "/submit-data" },
    ],
  },
  {
    title: "Resources",
    links: [
      { label: "Documentation", to: "/docs" },
      { label: "API Access", to: "/api" },
      { label: "Compliance", to: "/compliance" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Privacy Policy", to: "/privacy" },
      { label: "Terms of Service", to: "/terms" },
      { label: "Cookie Settings", to: "/cookies" },
    ],
  },
  {
    title: "About Us",
    links: [
      { label: "Careers", to: "/careers" },
      { label: "Methodology", to: "/methodology" },
      { label: "Contact", to: "/contact" },
    ],
  },
];

const Footer = () => (
  <footer className="bg-card border-t border-border mt-auto">
    <div className="section-container py-12">
      <div className="grid grid-cols-2 md:grid-cols-5 gap-8">
        <div className="col-span-2 md:col-span-1">
          <Link href="/" className="flex items-center gap-2 mb-4">
            <div className="relative h-9 w-9 overflow-hidden rounded-md">
              <Image
                src="/logoheader.png"
                alt="PT Dutabudi Tulusrejo Logo"
                width={36}
                height={36}
                className="object-contain transition-transform group-hover:scale-110"
                priority
              />
            </div>
            <span className="text-sm font-bold text-brand-navy">PT DUTABUDI TULUSREJO</span>
          </Link>
          <p className="text-sm text-muted-foreground">The global standard for plastic material data.</p>
        </div>
        {footerSections.map((section) => (
          <div key={section.title}>
            <h4 className="text-sm font-semibold text-brand-navy mb-3">{section.title}</h4>
            <ul className="space-y-2">
              {section.links.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.to}
                    className="text-sm text-muted-foreground hover:text-primary transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="mt-10 pt-6 border-t border-border text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} Dutabudi. All rights reserved.
      </div>
    </div>
  </footer>
);

export default Footer;
