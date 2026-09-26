export type Scene = {
  label: string;
  title: string[];
  support?: string;
  example?: string;
  detail?: string;
  variant?: "opening" | "closing" | "example" | "criteria" | "decision";
};

export const SCENES: readonly Scene[] = [
  {
    label: "THE PREMISE",
    title: ["The new era", "of marketing."],
    support: "LEAVE THE OLD WAY OF SEARCHING AND SELLING BEHIND.",
    variant: "opening",
  },
  {
    label: "THE SEARCH",
    title: ["Searching means", "doing all the work."],
    support: "RESULTS. REVIEWS. MESSAGES. CALLS. COMPARISONS.",
  },
  {
    label: "THE COMPETITION",
    title: ["Everyone wants", "the top search result."],
    support: "CALLS. CLICKS. WEBSITES. ADS. THOUSANDS OF ATTEMPTS TO BE FOUND.",
  },
  {
    label: "THE REQUEST",
    title: ["Just tell Soph", "what you need."],
    example: "“I NEED A PLUMBER THIS SATURDAY.”",
    variant: "example",
  },
  {
    label: "UNDERSTANDING",
    title: ["Soph understands", "what matters."],
    support: "WHAT NEEDS FIXING? WHERE? HOW URGENT IS IT?",
    detail: "SERVICE  ·  LOCATION  ·  TIMING  ·  BUDGET",
    variant: "criteria",
  },
  {
    label: "A LIVING MARKET",
    title: ["The market changes daily.", "Information should too."],
    support: "SERVICES, COVERAGE, PRICES, AND AVAILABILITY—VERIFIED AS THEY CHANGE.",
  },
  {
    label: "VERIFICATION",
    title: ["Missing information?", "Soph finds out."],
    support: "SOPH CALLS, ASKS, CHECKS AVAILABILITY, AND GETS QUOTES.",
  },
  {
    label: "THE DECISION",
    title: ["One result.", "The right one for you."],
    support: "FIT  ·  AVAILABILITY  ·  PRICE  ·  TRUST",
    detail: "THE TOP SPOT ISN’T FOR SALE.",
    variant: "decision",
  },
  {
    label: "THE CONNECTION",
    title: ["You find.", "Businesses connect."],
    support: "ONE PERSON WITH A REAL NEED. ONE BUSINESS READY TO HELP.",
  },
  {
    label: "WHAT’S NEXT",
    title: ["SOPH AI", "Under construction."],
    support: "WE’RE BUILDING A NEW WAY TO CONNECT PEOPLE WITH THE SERVICES AND BUSINESSES THEY NEED.",
    detail: "EVERY SEARCH MAKES US SMARTER.",
    variant: "closing",
  },
];
