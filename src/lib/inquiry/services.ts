/**
 * Optional services a customer can ask for. This file is the single list the
 * website uses: the panel, the summary and the WhatsApp message all read it.
 *
 * - Add a service: add an entry here and its texts under `services` in
 *   src/lib/i18n/dictionaries/inquiry-{tr,ar,en}.ts.
 * - Switch one off without code: admin panel, Settings, Rental requests.
 * - Every service is a request that the company confirms on WhatsApp.
 */
export const SERVICE_IDS = [
  "additional_driver", "child_seat", "baby_seat", "hotel_delivery", "hotel_collection", "different_return", "airport_meeting",
] as const;
export type ServiceId = (typeof SERVICE_IDS)[number];

export type ServiceDefinition = {
  id: ServiceId;
  icon: "user-plus" | "child" | "baby" | "hotel" | "luggage" | "route" | "plane";
  enabled: boolean;
  order: number;
  /** More than one can be asked for, up to this number. */
  maxQuantity?: number;
  /** Follows the pickup and return places instead of being stored a second time. */
  follows?: "pickup_hotel" | "return_hotel" | "different_return";
  /** Only offered in this situation. */
  visibleWhen?: "airport_pickup";
  /** Shown only when it is filled in. Enter an amount the company has confirmed, never an estimate. */
  verifiedPrice?: { amount: number; currency: string };
  /** Always true today: nothing is guaranteed before the company confirms it. */
  requestOnly: true;
};

export const SERVICES: ServiceDefinition[] = [
  { id: "additional_driver", icon: "user-plus", enabled: true, order: 1, requestOnly: true },
  { id: "child_seat", icon: "child", enabled: true, order: 2, maxQuantity: 4, requestOnly: true },
  { id: "baby_seat", icon: "baby", enabled: true, order: 3, maxQuantity: 2, requestOnly: true },
  { id: "hotel_delivery", icon: "hotel", enabled: true, order: 4, follows: "pickup_hotel", requestOnly: true },
  { id: "hotel_collection", icon: "luggage", enabled: true, order: 5, follows: "return_hotel", requestOnly: true },
  { id: "different_return", icon: "route", enabled: true, order: 6, follows: "different_return", requestOnly: true },
  { id: "airport_meeting", icon: "plane", enabled: true, order: 7, visibleWhen: "airport_pickup", requestOnly: true },
];

/** Services on offer, in order. `disabled` comes from the admin settings. */
export function activeServices(disabled: readonly string[] = [], all: ServiceDefinition[] = SERVICES): ServiceDefinition[] {
  return all.filter((s) => s.enabled && !disabled.includes(s.id)).sort((a, b) => a.order - b.order);
}
