export const categories = ["Technology", "Healthcare", "Legal", "Finance", "Architecture", "Consulting"] as const;
export type Category = (typeof categories)[number];

export interface Professional {
  id: string;
  name: string;
  specialty?: string;
  category: string;
  company?: string;
  location?: string;
  description: string;
  focus?: string;
  rating?: number;
  portrait?: string;
  href?: string;
}

type ProfileEntry = [name: string, specialty: string, company: string, location: string, description: string, focus: string, rating: number];

const entries: ProfileEntry[][] = [
  [
    ["Maya Chen", "Product Design Director", "Formline Studio", "London, UK", "I design digital products that make complicated work feel simple.", "Product strategy, design systems and accessibility", 4.9],
    ["Daniel Okafor", "Cloud Architect", "Meridian Systems", "Manchester, UK", "I help product teams make their infrastructure easier to operate as they grow.", "Cloud migrations, platform engineering and observability", 4.8],
    ["Sofia Reyes", "Engineering Lead", "Frame Digital", "Austin, TX", "I lead small teams building dependable software for everyday work.", "Web platforms, engineering management and delivery", 4.9],
    ["Oliver Bennett", "Security Consultant", "Fieldwork Security", "Bristol, UK", "I help organizations build practical security habits into how they ship software.", "Security architecture, risk reviews and secure delivery", 4.7],
  ],
  [
    ["Isabela Rocha", "Physical Therapist", "Movimento Clinic", "São Paulo, BR", "I work with active adults to build confidence and return to the activities they enjoy.", "Sports rehabilitation, mobility and return-to-activity plans", 4.9],
    ["Arjun Mehta", "Family Physician", "Camden Health Practice", "London, UK", "My practice focuses on building long-term relationships and making care easier to navigate.", "Preventive care, adult health and chronic condition management", 4.8],
    ["Naomi Brooks", "Clinical Psychologist", "Harbor Psychology", "Brooklyn, NY", "I support adults through transitions in work, relationships and family life.", "Anxiety, life transitions and evidence-based therapy", 5.0],
    ["Ethan Park", "Occupational Therapist", "Everyday Health Studio", "Vancouver, CA", "I help clients adapt daily routines and environments after injury or illness.", "Rehabilitation, adaptive equipment and workplace access", 4.8],
  ],
  [
    ["Leila Haddad", "Commercial Lawyer", "Haddad & Vale", "London, UK", "I advise founder-led businesses on contracts and commercial partnerships.", "Commercial agreements, licensing and company formation", 4.9],
    ["Claire Morgan", "Employment Mediator", "Bridge Mediation", "Edinburgh, UK", "I help teams and individuals work through employment disagreements before they escalate.", "Workplace disputes, negotiation and employment mediation", 4.8],
    ["Marcus Reed", "Privacy Counsel", "Northbank Legal", "Chicago, IL", "I work with growing companies to make privacy obligations manageable.", "Data protection, vendor agreements and privacy programs", 4.7],
    ["Elena Rossi", "Intellectual Property Lawyer", "Rossi Partners", "Milan, IT", "I help creative studios protect and license the work they make.", "Trademarks, copyright and creative industry contracts", 4.9],
  ],
  [
    ["Priya Shah", "Financial Planner", "Juniper Advisory", "Toronto, CA", "I help households put their savings, retirement and goals into one practical plan.", "Retirement planning, budgeting and financial education", 4.9],
    ["Gabriel Santos", "Forensic Accountant", "Bastion Accounting", "Singapore, SG", "I untangle complex records and make the findings clear to decision makers.", "Investigations, financial controls and reporting", 4.8],
    ["Amelia Hart", "Fractional CFO", "Tandem Finance", "Melbourne, AU", "I help independent businesses understand cash flow and plan for the next stage.", "Forecasting, cash management and board reporting", 4.9],
    ["Hana Kim", "Investment Analyst", "Cedar Research", "Seoul, KR", "I research public companies and translate the details into decision-ready briefs.", "Equity research, valuation and market analysis", 4.7],
  ],
  [
    ["Julien Moreau", "Residential Architect", "Atelier Moreau", "Lyon, FR", "I design homes around daylight, everyday routines and the character of their sites.", "Residential design, renovations and planning", 4.9],
    ["Amina Mensah", "Urban Designer", "Common Ground Studio", "Accra, GH", "I work on public spaces that reflect the people who use them every day.", "Public space, community engagement and master planning", 5.0],
    ["Ravi Patel", "Landscape Architect", "Contour Works", "San Francisco, CA", "I bring planting, water and built space together in resilient outdoor places.", "Landscape systems, planting design and water management", 4.8],
    ["Camila Duarte", "Interior Architect", "Linha Interior", "Lisbon, PT", "I turn existing buildings into thoughtful spaces for work and hospitality.", "Adaptive reuse, hospitality and workplace interiors", 4.9],
  ],
  [
    ["Thomas Hayes", "Operations Consultant", "Relay Advisory", "Dublin, IE", "I help growing service businesses make their day-to-day operations more reliable.", "Operating models, workflows and service delivery", 4.8],
    ["Jordan Williams", "People & Culture Advisor", "Openfield Partners", "Atlanta, GA", "I work with leaders to build clearer roles and healthier team practices.", "Organizational design, change management and facilitation", 4.9],
    ["Mateo Alvarez", "Sustainability Consultant", "Footprint Lab", "Mexico City, MX", "I help companies measure environmental impact and act on the findings.", "Carbon reporting, supply chains and sustainability planning", 4.8],
    ["Zoe Thompson", "Brand Strategist", "Good Form Collective", "Sydney, AU", "I help teams work out what makes their business distinct and how to communicate it.", "Positioning, audience research and brand architecture", 4.9],
  ],
];

export const professionals: Professional[] = entries.flatMap((group, categoryIndex) =>
  group.map(([name, specialty, company, location, description, focus, rating], index) => ({
    id: name.toLowerCase().replaceAll(" ", "-"),
    name, specialty, company, location, description, focus, rating,
    category: categories[categoryIndex],
    portrait: `/holodex/portraits/${categoryIndex * 4 + index + 1}.webp`,
  })),
);
