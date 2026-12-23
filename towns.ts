import { sites } from "./map";

// Places beyond the twelve on the seasonal map. New ones go at the end:
// townNotes, photos and the saved stops all follow this order.
export const extra = [
  "Ella",
  "Udawalawe",
  "Pinnawala",
  "Peradeniya",
  "Horton Plains",
  "Ramboda Falls",
  "Weligama",
  "Pasikuda",
  "Negombo",
  "Bentota",
  "Polonnaruwa",
  "Wadduwa",
  "Anuradhapura",
  "Mihintale",
  "Avukana",
  "Nalanda Gedige",
  "Kataragama",
];
export const towns = [...sites.map((x) => x[0]), ...extra];
export const townIndex = (name: string) => towns.indexOf(name);
// The map site whose region and season each extra place shares.
const nearest = [3, 10, 9, 9, 3, 3, 1, 7, 11, 0, 2, 11, 2, 2, 2, 2, 10];
export const nearestSite = (i: number) => (i < sites.length ? i : nearest[i - sites.length]);
// Longitude and latitude of the extra places shown in the destination explorer.
export const heritage: Record<string, [number, number, string]> = {
  Polonnaruwa: [81.001, 7.94, "flower"],
  Anuradhapura: [80.396, 8.35, "stupa"],
  Mihintale: [80.517, 8.351, "bird"],
  Avukana: [80.513, 8.011, "sun"],
  "Nalanda Gedige": [80.646, 7.67, "house"],
  Kataragama: [81.335, 6.415, "peacock"],
};
