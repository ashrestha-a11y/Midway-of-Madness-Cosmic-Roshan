import catalog from "./catalog.json" with { type: "json" };
import pools from "./hero-pools.json" with { type: "json" };
// Expand every recipe one layer at a time until there are no new matches.
export function expectedItems(hero) {
  const { normal, antiques } = pools[hero];
  const names = new Set([...normal, ...antiques]);
  let size;
  do {
    size = names.size;
    for (const { name, r } of catalog.data) {
      if (names.has(name))
        for (const route of r.split("/"))
          for (const part of route.split(" + ")) names.add(part.split(" ×")[0]);
    }
  } while (size !== names.size);
  return catalog.data.filter((x) => names.has(x.name));
}
