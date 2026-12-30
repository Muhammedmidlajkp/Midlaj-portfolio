// Words and screenshots for the project pages at /work/<id>. Titles, stack and
// links come from projectsData.js. This file is only read at build time, so it
// adds nothing to the JavaScript visitors download.
//
// Every statement here was checked against the live site or the project's source
// on 2026-12-30. Leave a field out rather than guess: the page skips it.
// TODO-MIDLAJ: for each project add, if true: your exact role, the year, and any
// result you can prove (`role`, `year`, `result`). See research/QUESTIONS-FOR-MIDLAJ.md.
const desktop = (name, alt, caption) => ({ name, alt, caption, widths: [480, 640, 960, 1280], avif: true, width: 1280, height: 800 });
const phone = (name, alt) => ({ name, alt, widths: [480, 640], avif: true, width: 640, height: 1385 });

export const caseStudies = {
  'roots-business': {
    pageTitle: 'Roots Business website for a denim maker | Muhammed Midlaj',
    pageDescription:
      'How I built the Roots website for a Bangalore apparel manufacturer: a nine-stage process, an enquiry form, and a tool for sending garment measurements.',
    lead: 'A website for a denim and apparel manufacturer that sells to brands, not shoppers.',
    client: 'Roots, apparel manufacturing',
    place: 'Bangalore, India',
    kind: 'Client website',
    purpose:
      'Brands looking for a factory need to know what it makes, how an order moves through it, and how to ask for a quote. The site is built around those three questions.',
    built: [
      ['The process, stage by stage', 'Nine stages from confirming the order to delivery, each with its own photo and text, so a brand can see where its order would be.'],
      ['A garment measurement tool', 'A separate page where a brand picks a garment and enters its measurements in centimetres or inches beside a labelled technical drawing, checks them, then sends them.'],
      ['A quote request that asks the right things', 'The form asks for company, location and what the brand wants made. Enquiries go to a Google Sheet, with WhatsApp as the next step.'],
      ['No framework', 'Plain HTML, CSS and JavaScript, with no libraries to load or keep updated.'],
    ],
    phone: phone('roots-phone', 'Roots home page on a phone: The engine behind the brands'),
    shots: [desktop('roots-measurements', 'Roots measurement page: a shirt drawing with labelled measurements beside the form', 'The measurement page. Each field matches a label on the drawing.')],
  },
  'bizbook-consultancy': {
    pageTitle: 'BizBook Consultancy website, Abu Dhabi | Muhammed Midlaj',
    pageDescription:
      'How I built the BizBook website for an Abu Dhabi accounting and tax consultancy: eight services, plain answers to common questions and a consultation form.',
    lead: 'A website for an accounting, tax and business consultancy in Abu Dhabi.',
    client: 'BizBook Consultancy',
    place: 'Abu Dhabi, UAE',
    kind: 'Client website',
    purpose:
      'Business owners arrive with a specific worry: VAT, corporate tax, an audit, closing a company. The site helps them find their service quickly and book a consultation about it.',
    built: [
      ['Eight services under one roof', 'Bookkeeping, VAT, corporate tax, consultancy, audit, software, ICV certification and liquidation, each described in a few lines.'],
      ['A consultation form', 'Visitors choose the service they need and leave their details. Each request is saved to a Google Sheet, and WhatsApp and phone buttons stay in reach.'],
      ['Answers before the call', 'A question section covers what clients ask most, and an updates section covers UAE tax news.'],
    ],
    phone: phone('bizbook-phone', 'BizBook home page on a phone with a Book a Consultation button'),
    shots: [desktop('bizbook-services', 'BizBook services section: bookkeeping, VAT and corporate tax cards', 'The services section, a short scroll from the top.')],
  },
  trustcore: {
    pageTitle: 'TrustCore Contracting website, Abu Dhabi | Muhammed Midlaj',
    pageDescription:
      'How I built the TrustCore website for an Abu Dhabi building maintenance company: separate pages for services and industries, and a proposal request form.',
    lead: 'A multi-page website for a building maintenance and facility management company.',
    client: 'Trust Core Contracting',
    place: 'Abu Dhabi, UAE',
    kind: 'Company website',
    purpose:
      'The company looks after very different buildings, from towers to clinics. The site lets a building owner start from the service they need or from the kind of building they run.',
    built: [
      ['A page for services', 'Civil, mechanical, electrical, plumbing, HVAC, fire safety and more, grouped into hard and soft services.'],
      ['A page for industries', 'Six sectors: commercial towers, residential communities, hotels, hospitals and clinics, retail centres and industrial facilities.'],
      ['Ways to get in touch', 'A proposal request form with a service menu, plus WhatsApp, phone and email.'],
      ['One set of styles', 'Tailwind CSS compiled into a single small stylesheet that every page shares, so colours and spacing stay the same across the site.'],
    ],
    phone: phone('trustcore-phone', 'TrustCore home page on a phone: Engineering the future of global infrastructure'),
    shots: [desktop('trustcore-industries', 'TrustCore industries page: Premium living standards delivered with precision', 'The industries page, for visitors who start from their building.')],
  },
  'yas-clinic': {
    pageTitle: 'Yas Clinic HSCT protocol system prototype | Muhammed Midlaj',
    pageDescription:
      'A React prototype for managing stem cell transplant protocols: a filterable library, a builder for drafts, a review queue and signed documents.',
    lead: 'A clickable prototype for managing stem cell transplant (HSCT) treatment protocols.',
    place: 'Prototype',
    kind: 'Web app prototype',
    purpose:
      'Transplant protocols change over time, and staff need to know which version is approved. The prototype shows how one could be written, reviewed, approved and found again.',
    built: [
      ['A library you can narrow down', 'Protocols filter by population, transplant type, donor type, intensity and status, and each shows its version and who approved it.'],
      ['Drafts and new versions', 'The builder lists drafts, including new versions of protocols that are already approved.'],
      ['A review queue', 'Submissions are listed as in review, returned or approved, with a log of recent activity.'],
      ['Signed documents', 'Each signed PDF is linked to the protocol version it supports and marked verified or pending.'],
    ],
    note: 'The prototype uses sample data and is not for clinical use.',
    shots: [
      desktop('yas-library', 'Protocol library with filters for population, transplant, donor type, intensity and status', 'The library. The filters show how many protocols match.'),
      desktop('yas-documents', 'Signed documents table with linked protocol versions and verification status', 'Signed documents, linked to the versions they support.'),
    ],
  },
  traveezy: {
    pageTitle: 'Traveezy, a Node.js travel platform | Muhammed Midlaj',
    pageDescription:
      'How I built Traveezy, a travel platform with AI trip plans, Google sign-in, Razorpay payments and an admin area, using Node.js, Express and MongoDB.',
    lead: 'A travel platform where people plan a trip with AI and book a place to stay.',
    kind: 'Full-stack web app',
    purpose:
      'Planning a trip and paying for it usually happen in different places. Traveezy puts both behind one account, and gives whoever runs it an admin area to manage the rest.',
    built: [
      ['AI trip plans', 'The server asks a language model (Llama 3.3, through Groq) for a plan and turns the answer into a page.'],
      ['Accounts', 'Sign up with an email code or with Google, then set travel preferences during onboarding.'],
      ['Bookings and payments', 'Razorpay handles payment, and travellers can cancel a booking.'],
      ['An admin area', 'Manage places, dates when a place cannot be booked, bookings and users, with charts for an overview.'],
    ],
    note: 'Traveezy is not online at the moment.',
  },
  'nizan-tech': {
    pageTitle: 'Nizan Tech, a sprint and timesheet app | Muhammed Midlaj',
    pageDescription:
      'How I built a team tracker with sprints, daily time blocks, leave and live admin updates, using Node.js, Express, MongoDB and Socket.io.',
    lead: 'An internal tool where a team plans sprints and logs its working day.',
    kind: 'Full-stack web app',
    purpose:
      'A manager wants to know how a sprint is going without asking everyone. Employees log work as they do it, and the admin side keeps itself up to date.',
    built: [
      ['The day in time blocks', 'Employees log what they worked on in blocks of time, see their totals for the sprint and search past entries.'],
      ['Live updates', 'When someone adds, edits or removes a block, the admin screen is told straight away through Socket.io.'],
      ['Sprints that can change', 'Admins create and assign sprints and mark leave. Employees can ask for more days or a changed plan, and an admin approves or declines.'],
      ['Two kinds of account', 'Employees and admins sign in to different screens, and the server checks the role before it answers.'],
    ],
    note: 'The live site opens on a sign-in page.',
  },
};
