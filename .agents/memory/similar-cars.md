---
name: Similar Cars section in Search
description: How the Similar Cars section works when searching a specific make/brand
---

`detectMakeInQuery(q)` maps aliases to canonical makes (chevy→Chevrolet, mercedes→Mercedes-Benz, etc).

`detectedMake` = result of detectMakeInQuery on current searchQuery.

`primaryCars` = filteredCars filtered to only detectedMake.
`similarCars` = allCars filtered to same vehicleCategory, different make, clean accidents, sorted by dealScore, max 4 shown.

Both computed in `index.tsx` via `useMemo`. FlatList uses `primaryCars` as data. `similarCars` rendered in `ListFooterComponent` with a divider row labeled "Similar Cars — Other Brands" and a note "These are not [make] vehicles".

**Why:** User rule that unrelated brands must NEVER appear in primary results; only in a clearly-labeled separate section.
