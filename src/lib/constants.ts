// Brand, Social, and Profile Constants for Oluwaleke Abiodun (a_short_dev)

export const OWNER_INFO = {
	name: "Oluwaleke Abiodun",
	shortName: "Leke",
	brand: "a_short_dev",
	title: "Full-Stack Software Engineer",
	roleLine: "Full-Stack Software Engineer · Web, Mobile & Infrastructure",
	tagline: "Fast interfaces · Reliable systems",
	location: "Lagos, Nigeria · Open to Remote & Relocation",
	phone: "+2349165913234",
	phoneFormatted: "+234 916 591 3234",
	email: "lakessyde@gmail.com",
} as const;

export const SOCIAL_LINKS = {
	github: "https://github.com/a-short-dev",
	linkedin: "https://www.linkedin.com/in/ashortdev/",
	twitter: "https://x.com/a_short_dev",
	substack: "https://devweaver.substack.com",
	whatsapp: `https://wa.me/${OWNER_INFO.phone}`,
} as const;

export const DOMAINS = {
	canonical: "https://oluwaleke.dev",
	vercel: "https://oluwaleke-dev.vercel.app",
} as const;
