import type { InquiryDictionary } from "./inquiry-tr";

const inquiry: InquiryDictionary = {
  search: {
    title: "Car rental request", pickup: "Pickup location", dropoff: "Return location", pickupDate: "Pickup date", returnDate: "Return date", pickupTime: "Pickup time", returnTime: "Return time",
    choosePlace: "Choose a place", chooseDate: "Add date", different: "Return to a different location", submit: "View Vehicles", clear: "Clear selection",
    confirmNote: "Availability and final pricing are confirmed via WhatsApp.",
    airportCharge: "Returning to a different airport costs extra and has to be confirmed. We tell you the amount on WhatsApp.",
  },
  places: { tzx: "Trabzon Airport (TZX)", rzv: "Rize-Artvin Airport (RZV)", ist: "Istanbul Airport (IST)", saw: "Sabiha Gökçen Airport (SAW)", hotel: "Hotel delivery", other: "Another location" },
  airportsShort: { tzx: "Trabzon (TZX)", rzv: "Rize-Artvin (RZV)", ist: "Istanbul (IST)", saw: "Sabiha Gökçen (SAW)" },
  placeHints: { tzx: "Trabzon", rzv: "Pazar, Rize", ist: "Arnavutköy, Istanbul", saw: "Pendik, Istanbul", hotel: "Name your hotel now or tell us later", other: "An address in our service area" },
  placeGroups: { airports: "Airports", hotels: "Hotels", others: "Other locations" },
  place: {
    hotelReturn: "Hotel collection", searchLabel: "Search for a place", searchPlaceholder: "Airport, hotel or district", useTyped: "Use this place: {q}",
    hotelTitle: "Hotel for pickup", hotelReturnTitle: "Hotel for return", otherTitle: "Place for pickup", otherReturnTitle: "Place for return",
    city: "City or district", cityPlaceholder: "For example: Trabzon, Ortahisar", hotel: "Hotel name", hotelUndecided: "I have not chosen my hotel yet",
    address: "Address or Google Maps link", addressPlaceholder: "Street, building or link",
    hotelCharge: "The charge depends on the distance to the hotel. We tell you on WhatsApp.", otherNote: "This address has to be confirmed.",
  },
  calendar: {
    title: "Rental dates", previous: "Previous month", next: "Next month", shortcuts: "Quick choice", done: "Done", timezone: "Times are local time in Türkiye.",
    startMark: "pickup", endMark: "return", help: "Use the arrow keys to move between days, Page Up and Page Down between months.",
  },
  duration: { label: "Rental duration", days: { one: "{n} day", other: "{n} days" }, hours: { one: "{n} hour", other: "{n} hours" }, minutes: { one: "{n} minute", other: "{n} minutes" }, join: " and " },
  errors: {
    place: "Please choose a place.", city: "Please enter the city or district.", hotel: "Enter the hotel name, or tick that it is not chosen yet.",
    pickupDate: "Choose a pickup date.", pickupTime: "Choose a pickup time.", returnDate: "Choose a return date.", returnTime: "Choose a return time.",
    past: "This time has passed. Please choose a later one.", order: "The return must be after the pickup.",
  },
  summary: {
    edit: "Edit", done: "Save", empty: "Add your place and dates and we will put them in your message.", add: "Add dates", continue: "Continue with {vehicle}",
    datesExpired: "Your earlier dates have passed. Please choose new ones.", vehicleGone: "The car you chose is no longer listed. Your other details are kept, so please choose another car.", sameReturn: "Return to the same place",
  },
  select: { select: "Select This Vehicle", selected: "Selected, continue", quickAsk: "Ask a quick question on WhatsApp" },
  panel: {
    title: "Prepare your request", close: "Close", vehicle: "Selected vehicle", changeVehicle: "Change vehicle", chooseVehicle: "Choose a vehicle", rental: "Rental details",
    services: "Optional services", servicesNote: "These are requests. We confirm on WhatsApp whether each one is possible and what it costs.", travel: "Travel details", travelNote: "All of this is optional.", optional: "optional",
    included: "Included in the rental", conditions: "Good to know", summary: "Request summary", whatsapp: "Check Price & Availability on WhatsApp", copy: "Copy message", copied: "Message copied", copyFailed: "Could not copy. Select the text in the preview instead.",
    preview: "Preview message", reset: "Reset request", resetConfirm: "Are you sure? Press again to reset", sendNote: "WhatsApp opens and you send the message yourself. This is not a reservation confirmation.",
    increase: "Increase: {item}", decrease: "Decrease: {item}",
  },
  services: {
    additional_driver: { title: "Additional driver", text: "If a second person will drive the car. Extra charge." },
    child_seat: { title: "Child seat", text: "Tell us the age, height and weight and we will prepare the right seat. Extra charge." },
    hotel_delivery: { title: "Hotel delivery", text: "We bring the car to your hotel. The charge depends on the distance." },
    hotel_collection: { title: "Hotel collection", text: "We collect the car from your hotel at the end. The charge depends on the distance." },
    different_return: { title: "Different return location", text: "Leave the car somewhere other than where you collected it. Extra charge, to be confirmed." },
    airport_meeting: { title: "Airport meeting", text: "Ask to be met at the terminal. We confirm whether it is possible." },
  },
  child: { title: "Child {n}", note: "Optional, to choose the right seat", age: "Age", height: "Height", weight: "Weight", cm: "cm", kg: "kg" },
  travel: {
    name: "Your name", adults: "Adults", kids: "Children", bags: "Suitcases", flight: "Flight number", flightPlaceholder: "TK1234",
    notes: "Your notes", notesPlaceholder: "Any additional information or special requests?",
  },
  capacity: "The {vehicle} seats {seats} and there are {people} of you. Choose another car, or ask us on WhatsApp.",
  capacityBags: "Luggage space in the {vehicle}: {large} large and {small} small suitcases. For more, choose another car or ask us on WhatsApp.",
  included: ["All our cars are automatic", "Unlimited mileage within our Northern Türkiye service area", "Winter tyres in the winter months"],
  conditions: ["The cars may not be driven on unpaved or gravel roads", "Snow chains are not provided", "Return to a different airport costs extra and depends on availability"],
  message: {
    greeting: "Hello FUMES Rent a Car,", intro: "I would like to ask about the availability and price of the following car.", vehicle: "Vehicle", pickup: "Pickup", dropoff: "Return",
    trip: "Travel Details", extras: "Additional Requests", notes: "Notes", adults: "Adults", kids: "Children", bags: "Suitcases",
    hotel: "Hotel", hotelUndecided: "Hotel (not chosen yet)", city: "City / district", address: "Address", differentAirport: "Return to a different airport", differentPlace: "Return to a different location",
    child_seat: { one: "{n} child seat", other: "{n} child seats" },
    closing: "Could you please confirm whether the car is available and send me the total price, including all charges and requested extras?", thanks: "Thank you.", comma: ", ",
  },
};
export default inquiry;
