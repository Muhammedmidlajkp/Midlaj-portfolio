// image: basename of the responsive set in public/img (see scripts/img.mjs).
// page: true when the project has its own page at /work/<id> (src/data/caseStudies.js).
// featured: shown large at the top of Projects; the rest appear in the index list.
// widths lists the generated sizes (WebP, plus AVIF when avif is true); the largest
// also exists as JPEG. Regenerate variants with: node scripts/make-variants.mjs
export const projects = [
  {
    id: 'weddesy',
    featured: true,
    // the live product now calls itself Wedeazy; the address still says weddesy
    title: "Wedeazy",
    desc: "An AI-powered wedding planning platform for Kochi that connects couples with services, consultations and specialists, with a guest mode and a story-first onboarding.",
    tags: ["Flutter", "Dart", "Web App", "AI"],
    image: { name: 'weddesy', widths: [480, 640, 960, 1280], avif: true, width: 1280, height: 800 },
    link: "https://weddesy.nizantech.com/",
  },
  {
    id: 'tayoki',
    featured: true,
    title: "Tayoki",
    desc: "A storefront for a Korean-inspired knitwear label: T-shirts and polos, a wishlist and cart, a page section on fabric weight and knit gauge, and a newsletter club.",
    tags: ["React", "CSS", "E-commerce", "Responsive Design"],
    image: { name: 'tayoki', widths: [480, 640, 960, 1280], avif: true, width: 1280, height: 800 },
    link: "https://muhammedmidlajkp.github.io/tayoki-userside/",
  },
  {
    id: 'roots-business',
    page: true,
    featured: true,
    title: "Roots Business",
    desc: "A premium business website for a Bangalore apparel and denim manufacturer, showcasing its nine-stage production process, product categories and an enquiry form for brands.",
    tags: ["HTML", "CSS", "JavaScript", "Responsive Design", "Client Project"],
    image: { name: 'rootsbusiness', widths: [480, 640, 960, 1280], avif: true, width: 1280, height: 800 },
    link: "https://www.rootsbusiness.in/",
  },
  {
    id: 'bizbook-consultancy',
    page: true,
    title: "BizBook Consultancy",
    desc: "A corporate website for an Abu Dhabi accounting, tax and business consultancy, with service pages, process and industry sections, FAQs and consultation booking.",
    tags: ["HTML", "CSS", "JavaScript", "Responsive Design", "Client Project"],
    image: { name: 'bizbookconsultancy', widths: [480, 640, 960, 1280], avif: true, width: 1280, height: 800 },
    link: "https://www.bizbookconsultancy.com/",
  },
  {
    id: 'traveezy',
    page: true,
    featured: true,
    title: "Traveezy",
    desc: "A full-stack travel platform with AI trip plans, Google sign-in, Razorpay payments for bookings, and an admin area for places, bookings and users.",
    tags: ["Node.js", "Express", "MongoDB", "EJS", "Razorpay", "REST APIs"],
    image: { name: 'traveezy', widths: [480, 640, 960, 1024], avif: true, width: 1024, height: 459 },
    // TODO-MIDLAJ: traveezy.online has an expired domain (checked 2026-11-20), so no live
    // link is shown. Renew it or add the live URL here as `link:` and the button returns.
  },
  {
    id: 'trustcore',
    page: true,
    featured: true,
    title: "TrustCore Contracting",
    desc: "A corporate website for a building maintenance and facility management company in Abu Dhabi, with separate pages for its services and the industries it serves.",
    tags: ["HTML", "Tailwind CSS", "JavaScript", "Responsive Design"],
    image: { name: 'trustcore', widths: [480, 640, 960, 1280], avif: true, width: 1280, height: 608 },
    link: "https://www.trustcorecontracting.ae/",
  },
  {
    id: 'yas-clinic',
    page: true,
    featured: true,
    title: "Yas Clinic HSCT Protocol System",
    desc: "A prototype protocol management system for a stem cell transplant (HSCT) clinic, with a workspace home, protocol library, builder, review workflow and documents.",
    tags: ["React", "Prototype", "Healthcare"],
    image: { name: 'yasclinic', widths: [480, 640, 960, 1280], avif: true, width: 1280, height: 800 },
    link: "https://muhammedmidlajkp.github.io/Yas-Clinic-HSCT-Prototype/",
  },
  {
    id: 'makeovers',
    featured: true,
    title: "Team N Makeovers",
    desc: "A luxury bridal beauty website for a South Asian makeup and hairstyling studio, with service packages, portfolio galleries and a booking enquiry form that asks for the wedding date.",
    tags: ["HTML", "Tailwind CSS", "JavaScript", "Responsive Design"],
    image: { name: 'makeovers', widths: [480, 640, 960, 1280], avif: true, width: 1280, height: 608 },
    link: "https://team-n-makeovers.vercel.app/",
  },
  {
    id: 'nizan-tech',
    page: true,
    title: "Nizan Tech",
    desc: "A team tracker for sprints and working hours: employees log their day in time blocks, and admins see new entries the moment they are saved.",
    tags: ["JavaScript", "Node.js", "Express", "MongoDB", "Socket.io"],
    image: null,
    link: "https://nizan-tech.vercel.app/",
  },
  {
    id: 'voice-agent',
    title: "AI Voice Calling Agent",
    desc: "An automated conversational AI assistant capable of handling interactive phone calls, executing custom backend workflows, and processing real-time responses.",
    tags: ["n8n", "Node.js", "AI APIs", "Webhooks"],
    image: null,
    link: "https://www.linkedin.com/posts/muhammed-midlaj-kp_ai-n8n-automation-ugcPost-7455562621023358976--rnC",
  }
];
