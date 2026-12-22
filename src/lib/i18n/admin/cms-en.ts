import type { CmsDictionary } from "./cms-tr";

const cms: CmsDictionary = {
  groups: { fleet: "Fleet", content: "Content", marketing: "Marketing", settings: "Settings" },
  nav: { analytics: "Analytics", pages: "Homepage and pages", media: "Media library", library: "Prepared content", company: "Company", contact: "Contact and WhatsApp", social: "Social media", seo: "SEO and languages" },
  collections: {
    faq: { title: "FAQ", subtitle: "Questions and answers shown on the FAQ page and the homepage.", add: "New question" },
    services: { title: "Services", subtitle: "Only confirmed services should be published. Featured ones also appear under the homepage photo.", add: "New service" },
    blog: { title: "Blog", subtitle: "Articles in three languages, with drafts, scheduling and sources.", add: "New article" },
    destinations: { title: "Destinations", subtitle: "Places to visit in Northern Türkiye.", add: "New destination" },
    offers: { title: "Campaigns", subtitle: "Offers shown on the website. An offer disappears by itself after its end date.", add: "New campaign" },
    reviews: { title: "Reviews", subtitle: "Real customer reviews only. The section stays hidden while none is published.", add: "New review" },
    gallery: { title: "Gallery", subtitle: "Photos and video links. Items with a category appear on the gallery page.", add: "New photo" },
    "content-categories": { title: "Content categories", subtitle: "Categories for the FAQ, blog and gallery, and the blog tags.", add: "New category" },
  },
  list: {
    publishReady: "Publish everything marked ready ({n})", publishReadyText: "{n} items whose review status is \"Ready to publish\" will appear on the website.", publishedCount: "{n} items published.",
    search: "Search…", empty: "Nothing here yet.", noMatch: "Nothing matches these filters.", all: "All", status: "Status", review: "Review status", language: "Language", category: "Category",
    published: "Published", draft: "Unpublished", scheduled: "Scheduled", expired: "Ended", missing: "Missing: {lang}", languages: "Complete languages", count: "{n} items",
    publish: "Publish", unpublish: "Unpublish", feature: "Feature", unfeature: "Remove from featured", up: "Move up", down: "Move down",
    deleteTitle: "Delete permanently?", deleteText: "\"{name}\" and its translations will be deleted. This cannot be undone.", deleted: "Deleted.", updated: "Updated.", orderHint: "Clear the filters to change the order.",
  },
  editor: {
    details: "Details", texts: "Texts", links: "Related content", sources: "Sources", publication: "Publication", preview: "Preview", previewHint: "Save first to preview.",
    saveDraft: "Save", publish: "Publish now", schedule: "Schedule", update: "Save and update website", unpublish: "Unpublish", saved: "Saved.", autosaved: "Saved automatically at {time}", unsaved: "Unsaved changes", saving: "Saving…",
    publishAt: "Publication date (Türkiye time)", publishAtHint: "Leave empty to publish right away. With a future date the article appears by itself, up to 5 minutes after that time.", isScheduled: "Scheduled for {date}", isLive: "Live on the website since {date}", live: "Live on the website", notLive: "Not visible to visitors",
    taken: "This URL is already in use.",
    incomplete: "Fill in the main texts in at least one language before publishing.", complete: "Complete", notComplete: "Not complete, so it is not shown in this language",
    review: "Review status", featured: "Featured", choose: "Choose", none: "None", chooseImage: "Choose image", changeImage: "Change", removeImage: "Remove", notFound: "This item no longer exists.", tabs: "Language of the texts",
  },
  featuredHints: {
    faq: "Show on the homepage (5 to 7 questions work best).", services: "Show in the strip under the homepage photo.", blog: "Show as the large article on the blog page.",
    destinations: "Show on the homepage.", offers: "Show on the homepage.", reviews: "Show on the homepage.",
  },
  fields: {
    category_id: "Category", slug: "URL (slug)", icon: "Icon", image_path: "Image", cover_path: "Cover image", cover_credit: "Photo credit", cover_credit_url: "Credit link", og_image_path: "Share image (Open Graph)", last_verified_on: "Information last verified on",
    distance_km: "Road distance (km)", duration_minutes: "Driving time (minutes)", distance_source_url: "Source of the distance", maps_url: "Google Maps link", latitude: "Latitude", longitude: "Longitude", recommended_categories: "Suitable vehicle categories",
    discount_percent: "Discount (%)", starts_at: "Starts (Türkiye time)", ends_at: "Ends (Türkiye time)", author_name: "Customer name", rating: "Rating (1 to 5)", body: "Text", locale: "Language", review_date: "Date", source: "Source", source_url: "Link to the review", photo_path: "Customer photo",
    video_url: "Video link", destination_id: "Destination", post_id: "Article", credit: "Photo credit", credit_url: "Credit link", kind: "Used for", name_tr: "Name (Turkish)", name_ar: "Name (Arabic)", name_en: "Name (English)",
    question: "Question", answer: "Answer", title: "Title", description: "Description", excerpt: "Summary", faqs: "Questions and answers", cover_alt: "Description of the cover image", whatsapp_message: "WhatsApp message", seo_title: "SEO title", seo_description: "SEO description",
    name: "Name", summary: "Summary", start_location: "Starting point", best_season: "Best season", road_conditions: "Road conditions", tips: "Recommendations", terms: "Terms", alt: "Image description", caption: "Caption",
  },
  hints: {
    slug: "Lowercase letters, numbers and hyphens. Leave empty to create it from the title.", answer: "A blank line starts a new paragraph.", og_image_path: "Optional. The cover image is used when empty.",
    distance_km: "Leave empty unless verified.", discount_percent: "Only a discount you really give. Leave empty otherwise.", video_url: "Optional https link to a short video (YouTube, Instagram or a video file).", photo_path: "Only with the customer's permission.",
    whatsapp_message: "Optional. The message prepared for customers who write from this page.", cover_alt: "Describe what the photo shows, for visitors who cannot see it.", alt: "Describe what the photo shows.", tips: "One recommendation per line.", source_url: "Optional.", seo_title: "Optional. The title is used when empty.", seo_description: "Optional. The summary is used when empty.",
  },
  options: {
    kind: { faq: "FAQ", blog: "Blog", tag: "Blog tags", gallery: "Gallery" },
    source: { direct: "Told us directly", google: "Google", whatsapp: "WhatsApp", instagram: "Instagram", other: "Other" },
    review_status: { researching: "Researching", draft: "Draft", fact_check: "Fact-check required", company_confirmation: "Company confirmation required", reviewed: "Reviewed", ready: "Ready to publish" },
    status: { verified: "Verified", partial: "Partly verified", unverified: "Not verified" },
  },
  linkLabels: { blog_post_tags: "Tags", blog_post_destinations: "Related destinations", blog_post_vehicles: "Related vehicles", blog_post_related: "Related articles", destination_vehicles: "Related vehicles", special_offer_vehicles: "Vehicles in this campaign" },
  linkHint: "When nothing is chosen, suitable items are picked automatically.",
  sources: { hint: "Only sources marked as public are shown at the end of the page.", add: "Add source", title: "Title", url: "Link", publisher: "Publisher", language: "Language", published_on: "Published", verified_on: "Verified on", claim: "Claim", status: "Status", notes: "Internal notes", is_public: "Show on the page", remove: "Remove source" },
  faqs: { q: "Question", a: "Answer", add: "Add question", remove: "Remove question" },
  rich: {
    label: "Text editor", h2: "Heading", h3: "Subheading", bold: "Bold", italic: "Italic", ul: "Bulleted list", ol: "Numbered list", quote: "Quote", link: "Link", image: "Image", table: "Table", undo: "Undo", redo: "Redo", unlink: "Remove link", apply: "Apply",
    linkHint: "https://… or a page of this site: destination:uzungol, article:…, vehicle:renault-duster, page:contact, whatsapp:", alt: "Image description", credit: "Credit under the image",
    addRow: "Add row", addColumn: "Add column", deleteRow: "Delete row", deleteColumn: "Delete column", deleteTable: "Delete table",
  },
  analytics: {
    title: "Analytics", subtitle: "Visits and WhatsApp clicks. These numbers are not bookings.", off: "Statistics are off. Once you switch them on, only visits from that moment are counted.", toggle: "Collect visit statistics", toggleHint: "No cookies, IP addresses, names, phone numbers or message texts are stored. Add a short note to your privacy text before you switch this on.",
    ranges: { today: "Today", d7: "7 days", d30: "30 days", d90: "90 days", custom: "Custom" }, from: "From", to: "To", apply: "Show",
    views: "Page views", visitors: "Visitors", visitorsHint: "The same person counts again on another day, because we do not follow visitors between days.", whatsapp: "WhatsApp clicks", whatsappHint: "Clicks on the button, not messages sent and not bookings.", vehicleViews: "Vehicle page views",
    daily: "By day", table: "Show as a table", day: "Day", vehicles: "Most viewed vehicles", vehicleWhatsapp: "Vehicles most asked about on WhatsApp", posts: "Most read articles", destinations: "Most viewed destinations", locales: "Languages", devices: "Devices", countries: "Countries", referrers: "Where visitors come from", direct: "Direct or unknown", unknown: "Unknown", device: { mobile: "Phone", tablet: "Tablet", desktop: "Computer" }, empty: "Nothing recorded in this period.",
  },
  library: {
    title: "Prepared content", subtitle: "Researched articles, destinations and questions. They are added to the panel as drafts and stay off the website until you publish them.", articles: "Articles", destinations: "Destinations", faq: "Questions", empty: "This version contains no prepared content.",
    add: "Add the missing ones as drafts ({n})", refresh: "Also refresh unpublished drafts (your edits to them are replaced)", working: "Adding {n} of {total}", done: "{n} items added as drafts.", failed: "{n} items could not be added: {names}", missing: "Not in the panel", draft: "Draft", published: "Published",
    publish: "Publish all drafts ({n})", publishText: "{n} items will be visible to visitors at once, including prepared drafts you have edited.", publishing: "Publishing {n} of {total}", publishDone: "{n} items published.", publishFailed: "{n} items could not be published: {names}", interrupted: "The connection was lost. Everything finished so far is saved. When you are back online, reload the page and press the button again to continue.",
  },
  media: { title: "Media library", subtitle: "Images uploaded for the website content.", upload: "Upload images", choose: "Choose an image", empty: "No images uploaded yet.", deleteTitle: "Delete image?", deleteText: "The file will be permanently deleted.", inUse: "This image is used in the website content, so it was not deleted.", uploaded: "Images uploaded.", copy: "Copy link", copied: "Copied." },
};
export default cms;
