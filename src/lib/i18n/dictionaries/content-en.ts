import type { ContentDictionary } from "./content-tr";

const content: ContentDictionary = {
  nav: { services: "Services", explore: "Explore the Black Sea", blog: "Blog", faq: "FAQ", compare: "Compare Vehicles", find: "Find My Car", gallery: "Gallery", main: "Main menu", mobile: "Mobile menu", breadcrumb: "Breadcrumb" },
  common: { search: "Search", all: "All", clear: "Clear", previous: "Previous", next: "Next", page: "Page {n} of {total}", photo: "Photo", askWhatsapp: "Ask on WhatsApp", noResults: "Nothing matches your search.", preview: "Preview: only administrators can see this page." },
  faq: {
    title: "Frequently asked questions", description: "Short answers about renting, collecting the car, documents and driving.", search: "Search the questions", categories: "Question categories",
    homeTitle: "What travellers ask us", all: "All questions", ctaTitle: "Can't find your answer?", ctaText: "Write to us on WhatsApp and we will answer for your trip.", results: "{n} questions",
  },
  services: { title: "Our services", description: "What we offer while you have the car. We go through all the conditions with you before you collect it.", homeTitle: "With you from handover to return", all: "All services", ask: "Ask about this service" },
  blog: {
    title: "The Black Sea road guide", description: "Sourced articles on car rental, routes and places worth the drive.", homeTitle: "Read before you set off", all: "All articles",
    search: "Search the articles", categories: "Article categories", minutes: "{n} min read", published: "Published", updated: "Updated", featured: "Featured article", read: "Read article", results: "{n} articles",
    toc: "In this article", share: "Share", copyLink: "Copy link", copied: "Link copied", faqs: "Quick answers", sources: "Sources", verified: "Information last checked on {date}.",
    related: "Keep reading", destinations: "Places in this article", vehicles: "Cars for this trip", vehiclesNote: "The right car depends on the road, the weather and how many of you there are. If you are unsure, ask us.",
    ctaTitle: "Looking for a car for your trip?", ctaText: "Send us your dates and how many of you are travelling, and we will choose a suitable car together.", tags: "Tags",
  },
  destinations: {
    title: "Explore the Black Sea", description: "Places you can reach by car around Trabzon and Rize, with distances, road conditions and the best time to go.", homeTitle: "Where to go in Northern Türkiye", all: "All places",
    distance: "Distance by road", km: "about {n} km", duration: "Driving time", hours: "{h} h", minutes: "{m} min", from: "From {place}", season: "Best season", road: "Road conditions", suitable: "Suitable type of car", map: "Open in Google Maps", distanceNote: "Driving times vary with traffic, weather and season.",
    tips: "Recommendations", gallery: "Photos", vehicles: "Cars for this route", articles: "Related articles", others: "Other places", source: "Source of the distance",
    ctaTitle: "Rent a car for {place}", ctaText: "Tell us when and where you would like to collect the car and we will arrange the details with you.", facts: "Before you go",
    note: "This page is a travel suggestion. It does not mean that we have a branch here.",
  },
  compare: {
    title: "Compare vehicles", description: "Look at two or three cars side by side.", add: "Add to comparison", added: "In comparison", remove: "Remove from comparison", clear: "Clear list", open: "Compare", choose: "Add a car", max: "You can compare up to 3 cars.",
    differences: "Show differences only", onlyDifferent: "The recorded details of these cars are the same.", unknown: "Not specified", empty: "Choose at least two cars to compare.", selected: "{n} selected", tray: "Comparison list", equipment: "Equipment", specs: "Specification", differs: "Different",
  },
  find: {
    title: "Find my car", description: "Answer six short questions and we will show the most suitable cars in our fleet.", homeTitle: "Which car suits you?", homeText: "Tell us how many of you there are, how much luggage you have and where you are going, and we will suggest a car from our fleet.", start: "Answer the questions", step: "Question {n} of {total}", back: "Back", next: "Continue", result: "Show results", restart: "Start again",
    questions: { passengers: "How many people are travelling?", luggage: "How many pieces of luggage?", journey: "What kind of trip is it?", category: "Do you prefer a type of car?", transmission: "Which transmission would you like?", priority: "What matters most to you?" },
    journeys: { city: "In the city", highway: "Long distances", mountain: "Highlands and mountain roads", mixed: "A bit of everything" },
    priorities: { economy: "Fuel consumption", comfort: "Comfort", family: "Family travel", luggage: "Luggage space", suv: "An SUV", city: "Easy city driving" },
    noPreference: "No preference", passengersValue: "{n} travelling", luggageValue: "{n} pieces", more: "{n} or more",
    best: "Best match for you", others: "Other options", why: "Why this car?", check: "Ask us about", none: "None of our recorded cars fits this number of people.", noneText: "Write to us on WhatsApp and we will look at the options together.",
    disclaimer: "The suggestion uses the recorded details of our cars. We confirm availability for your dates on WhatsApp.",
    reasons: { bags: "Luggage space: {bags}", capacity: "Seats {n}", category: "Matches your choice: {category}", transmission: "{transmission} transmission", hybrid: "Hybrid engine, which helps use less fuel in stop-and-go traffic", suvMountain: "Its higher body is an advantage on highland roads", compactCity: "Its size makes city driving and parking easier", suvFamily: "The SUV body suits families and their things", suvComfort: "The SUV body gives you a roomy seat on long drives", ac: "Air conditioning", luggage: "{n} L of luggage space" },
    warnings: { bags: "Luggage space: {bags}. You have more pieces, so ask us first.", capacity: "The number of seats is not recorded on our website. Ask us whether it suits {n} people.", luggage: "The luggage space is not recorded. Ask us whether {n} pieces will fit.", category: "Not the type of car you chose", transmission: "Not the transmission you chose" },
  },
  offers: { title: "Offers", description: "The offers that are valid now.", homeTitle: "Current offers", until: "Until {date}", discount: "{n}% off", terms: "Terms of the offer", vehicles: "Cars in this offer", ask: "Ask about this offer" },
  reviews: { asOf: "as of {date}", google: { few: "Google reviews", many: "Google reviews", other: "Google reviews" }, homeTitle: "What our customers say", rating: "{n} out of 5", source: { direct: "Told to us directly", google: "Google review", whatsapp: "WhatsApp", instagram: "Instagram", other: "Customer review" }, viewSource: "Source of the review", language: "Written in {lang}", languages: { tr: "Turkish", ar: "Arabic", en: "English" } },
  gallery: { title: "Gallery", description: "Photos of our cars and the roads of the Black Sea.", categories: "Gallery categories", open: "Enlarge photo: {alt}", video: "Open video", close: "Close", next: "Next photo", previous: "Previous photo" },
  whatsapp: {
    faq: "Hello, I have a question about renting a car.", services: "Hello, I would like information about your services.", service: "Hello, I would like to ask about your \"{service}\" service.",
    blog: "Hello, I am planning a trip and would like to rent a car.", post: "Hello, I read \"{title}\" on your website and would like information about renting a car.",
    destinations: "Hello, I would like to rent a car for my Black Sea trip.", destination: "Hello, I would like to rent a car to visit {place}. Which cars would be suitable?",
    offers: "Hello, I would like information about your current offers.", offer: "Hello, I would like to ask about the offer \"{title}\".",
    compare: "Hello, I am comparing your cars and would like some help.", compareVehicles: "Hello, I am deciding between these cars: {vehicles}. Could you help me choose?", gallery: "Hello, I would like information about your cars.",
    find: "Hello, I am looking for a car that suits me.", findResult: "Hello, your website suggested this car: {vehicle}.\nPassengers: {passengers}\nLuggage: {luggage}\nTrip: {journey}\nType of car: {category}\nTransmission: {transmission}\nPriority: {priority}\nIs it available for my dates?",
    findNone: "Hello, I am looking for a suitable car.\nPassengers: {passengers}\nLuggage: {luggage}\nTrip: {journey}\nType of car: {category}\nTransmission: {transmission}\nPriority: {priority}",
  },
};
export default content;
