---
name: Dealer directory screen
description: How the dealer browser is structured and accessed
---

`utils/dealers.ts` — Dealer interface + ALL_DEALERS (23 dealers across 11 categories: Toyota, Honda, Chevy, Ford, BMW, Mercedes, Porsche, Tesla, Used Car, Luxury, Independent) + DEALER_CATEGORIES + getDealersByType().

`components/DealerCard.tsx` — shows logo (colored initials placeholder), name, verified badge, star rating, inventory count, certifications chips, description, address (links to Google Maps), hours (expandable), Call/Website/Directions action buttons.

`app/dealers.tsx` — non-tab full screen. Horizontal category chips at top. FlatList of DealerCard. Accessed via router.push("/dealers") from the Search screen's ListFooterComponent "Browse Dealer Directory" banner.

**Why:** 5-tab constraint kept clean; dealers accessed from search footer. Tab bar not expanded to 6 tabs.
