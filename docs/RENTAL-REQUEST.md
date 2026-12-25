# Rental request (WhatsApp)

Customers choose place, dates, car and extras on the website. The result is a
WhatsApp message that they send themselves. Nothing is reserved, stored in the
database or checked against availability, and every published car stays visible
for any dates.

| Part | File |
| --- | --- |
| Search panel in the hero | `src/components/inquiry/search-widget.tsx` |
| Bar above the list of cars | `src/components/inquiry/request-bar.tsx` |
| Request with extras and summary | `src/components/inquiry/inquiry-panel.tsx` |
| Calendar, places | `date-range-picker.tsx`, `location-picker.tsx` |
| Rules, validation, message | `src/lib/inquiry/` (no React, tested alone) |
| Texts | `src/lib/i18n/dictionaries/inquiry-{tr,ar,en}.ts` |

## Changing the optional services

- **Switch one off or on:** admin panel, Settings, "Rental request services".
  No database update is needed. Hotel delivery, hotel collection and different
  return follow the places the customer picks, so they are not in that list.
- **Texts:** `services` in the three `inquiry-*.ts` files (page) and `message`
  (WhatsApp).
- **Order, quantity, new service:** `src/lib/inquiry/services.ts`. A new service
  needs an id and icon there and its texts in the three languages; TypeScript
  reports what is missing.
- **Price:** only through `verifiedPrice`, and only an amount the company has
  confirmed. Without it no price is shown.

## Suitcases per car

Admin panel, Settings, "Rental request services", below the switches: large and
small suitcases for each car. The number appears on the cards, the car page, the
comparison and the request, and the request says so when the customer has more.
A car left empty shows nothing. The first confirmed numbers are in
`supabase/update-2026-12-25-luggage-seats.sql`.

## Privacy

The request lives in `sessionStorage` of the customer's tab for at most twelve
hours after the last change. It is not in the page address, not sent to our
server and not in the statistics, which record only that a WhatsApp link was
used and for which car.

## Connecting a reservation system later

`InquiryState` holds the whole request and `validateRental` and `rentalMinutes`
describe the period. An availability or price service can take that state as
input and pass its answer to `RequestBar` and `InquiryPanel`; the fields stay
as they are.
