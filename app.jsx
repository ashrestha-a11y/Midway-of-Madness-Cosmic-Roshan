import { Account, useProgress } from "./cloud";
import React, { useState as state } from "react";
import { createRoot } from "react-dom/client";
import { heroes, data } from "./catalog.json";
const ingredients = {
  Shawl: "shawl",
  "Morbid Mask": "lifesteal",
  Circlet: "circlet",
  Crown: "crown",
  Diadem: "diadem",
  Chainmail: "chainmail",
  Buckler: "buckler",
  "Wizard Hat": "wizard_hat",
  "Belt of Strength": "belt_of_strength",
  "Soul Booster": "soul_booster",
  "Ring of Tarrasque": "ring_of_tarrasque",
  Cloak: "cloak",
  "Specialist's Array": "specialists_array",
  "Voodoo Mask": "voodoo_mask",
  Splintmail: "splintmail",
  "Oblivion Staff": "oblivion_staff",
  "Slippers of Agility": "slippers",
  Quarterstaff: "quarterstaff",
  Headdress: "headdress",
  "Ring of Regen": "ring_of_regen",
  "Ultimate Orb": "ultimate_orb",
  "Demon Edge": "demon_edge",
  Hyperstone: "hyperstone",
  "Sacred Relic": "relic",
  "Ring of Health": "ring_of_health",
  "Broom Handle": "broom_handle",
  Perseverance: "pers",
  Claymore: "claymore",
  "Mithril Hammer": "mithril_hammer",
  "Talisman of Evasion": "talisman_of_evasion",
  "Orb of Venom": "orb_of_venom",
  "Vitality Booster": "vitality_booster",
  "Blade of Alacrity": "blade_of_alacrity",
  "Fluffy Hat": "fluffy_hat",
  "Sage's Mask": "sobi_mask",
  "Mystic Staff": "mystic_staff",
  "Orb of Frost": "orb_of_frost",
  "Robe of the Magi": "robe",
  "Boots of Speed": "boots",
  "Gauntlets of Strength": "gauntlets",
  "Ghost Scepter": "ghost",
  "Band of Elvenskin": "boots_of_elves",
  "Gloves of Haste": "gloves",
  "Quelling Blade": "quelling_blade",
  Pavise: "pavise",
  "Drum of Endurance": "ancient_janggo",
  "Shadow Amulet": "shadow_amulet",
  "Void Stone": "void_stone",
  "Blitz Knuckles": "blitz_knuckles",
  "Chasm Stone": "chasm_stone",
  "Mantle of Intelligence": "mantle",
  "Ogre Axe": "ogre_axe",
  "Blades of Attack": "blades_of_attack",
  "Vampire Fangs": "vampire_fangs",
  "Wind Lace": "wind_lace",
  Reaver: "reaver",
  "Point Booster": "point_booster",
  "Energy Booster": "energy_booster",
  Broadsword: "broadsword",
  "Ring of Protection": "ring_of_protection",
  Platemail: "platemail",
  Eaglesong: "eagle",
  "Tiara of Selemene": "tiara_of_selemene",
  "Helm of Iron Will": "helm_of_iron_will",
  "Orb of Blight": "blight_stone",
  "Ring of Basilius": "ring_of_basilius",
  "Staff of Wizardry": "staff_of_wizardry",
};
import info from "./details.json";
function ItemDetails({ name }) {
  const { summary, stats, active, passive, costs } = info[name];
  return (
    <div className="itemInfo">
      <p>{summary}</p>
      {Object.keys(stats).length > 0 && (
        <>
          <small>
            {name === "Arcane Blink"
              ? "STATS · INCLUDING INTELLIGENCE BONUSES"
              : "ITEM STATS"}
          </small>
          <div className="statGrid">
            {Object.entries(stats).map(([stat, v]) => (
              <div key={stat}>
                <strong>{v}</strong> {stat}
              </div>
            ))}
          </div>
        </>
      )}
      {[active, passive].map(
        (effect) =>
          effect && (
            <div
              className={effect === active ? "power use" : "power innate"}
              key={effect.name}
            >
              <strong>{effect.name}</strong>
              {(effect === active || !active) && (
                <div className="metrics">
                  {effect.target && <span>{effect.target}</span>}
                  {Object.entries(costs || {}).map(([key, value]) => (
                    <span key={key}>
                      {key} <strong>{value}</strong>
                    </span>
                  ))}
                </div>
              )}
              <p>{effect.text}</p>
            </div>
          ),
      )}
    </div>
  );
}

const byName = Object.fromEntries(data.map((x) => [x.name, x]));
const money = (n) => (n ? n.toLocaleString("en-US") + " g" : "—");
const eligible = (x, h) =>
  !x.direct || x.direct.includes(h) || x.auto.includes(h);
const heroIcon = (h) =>
  ({ "Bex & Bogg": "bex", Timbersaw: "shredder", Windranger: "windrunner" })[
    h
  ] || h.toLowerCase().replaceAll(" ", "_");
function Pic({ x, h }) {
  const label = h || x.name;
  return (
    <span
      aria-hidden="true"
      className={"pic " + (h ? "hero" : "")}
      style={{ "--tone": (label.charCodeAt(1) * 23) % 360 }}
    >
      {label
        .split(" ")
        .map((a) => a[0])
        .join("")
        .slice(0, 2)}
      <img
        key={label}
        alt=""
        loading="eager"
        src={
          "/icons/" + (h ? "heroes/" + heroIcon(h) : "items/" + x.icon) + ".png"
        }
        onError={(e) => (e.target.hidden = true)}
      />
    </span>
  );
}
function App({ user }) {
  const [group, setGroup] = state("All heroes");
  const { wins, plans, warning, bar, ready, busy, change } = useProgress(user);
  function toggle(a) {
    const list = wins.includes(a) ? wins.filter((n) => n !== a) : [...wins, a];
    storeWins(list);
  }
  const code = heroes
    .reduce((v, a, i) => v + (wins.includes(a) ? 2 ** i : 0), 0)
    .toString(16)
    .padStart(8, "0")
    .toUpperCase();
  function merge() {
    const value = window
      .prompt(
        "Enter the 8-character progress code from your other browser. Existing clears will be kept.",
      )
      ?.trim();
    if (!value) return;
    if (!/^[0-7][0-9a-f]{7}$/i.test(value))
      return alert("Invalid progress code.");
    const bits = parseInt(value, 16);
    storeWins(heroes.filter((a, i) => wins.includes(a) || bits & (2 ** i)));
  }
  function storeWins(list) {
    change(list, plans);
  }
  const [h, hero] = state("Crystal Maiden"),
    [x, item] = state(byName["Timeless Relic"]),
    [q, search] = state(""),
    [f, filter] = state(""),
    [tab, category] = state("Antiques");
  const plan = plans[h] || [],
    included = plan.includes(x.name);
  function update(list) {
    let p = { ...plans, [h]: list };
    change(wins, p);
  }
  function choose(n) {
    hero(n);
    search("");
    filter("");
    category("Antiques");
    if (!eligible(x, n) || !x.direct) item(byName["Apex"]);
  }
  function open(y) {
    item(y);
    if (innerWidth < 981)
      document.querySelector("aside").scrollIntoView({ behavior: "smooth" });
  }
  const [order, setOrder] = state("default");
  const listRef = React.useRef(null);
  React.useEffect(() => {
    if (listRef.current) listRef.current.scrollTop = 0;
  }, [order, tab, q, h]);
  React.useEffect(() => {
    const panel = document.querySelector("aside");
    if (panel) panel.scrollTop = 0;
  }, [x]);
  const shown = data.filter(
    (y) =>
      (tab === "All items" ||
        (eligible(y, h) && (tab === "Antiques" ? y.direct : !y.direct))) &&
      (y.name + " " + y.r).toLowerCase().includes(q.toLowerCase().trim()),
  );
  if (order !== "default")
    shown.sort((a, b) => {
      const alpha = a.name.localeCompare(b.name, "en", { numeric: true });
      if (order === "az") return alpha;
      if (order === "za") return -alpha;
      if (!a.p || !b.p) return Number(!a.p) - Number(!b.p) || alpha;
      return (order === "low" ? a.p - b.p : b.p - a.p) || alpha;
    });
  const roster = heroes
    .filter(
      (a) =>
        (group === "All heroes" ||
          wins.includes(a) === (group === "Completed")) &&
        a.toLowerCase().includes(f.trim().toLowerCase()),
    )
    .sort();
  const next = data.filter((y) =>
    y.r.split(/ \+ |\//).some((c) => c.replace(" ×2", "") === x.name),
  );
  const status = (y) =>
    y.auto?.includes(h)
      ? "Auto-combine only"
      : !eligible(y, h)
        ? "Unavailable"
        : y.kind;
  return (
    <>
      {bar}
      {ready && (
        <div className="workspace" inert={busy}>
          <header>
            <span className="mark">✧</span>
            <div>
              <small>DOTA 2　 /　 BUILD PLANNER</small>
              <h1>Midway of Madness</h1>
            </div>

            <a
              href="https://midwaymadness.org/antiques"
              target="_blank"
              rel="noreferrer"
            >
              Patch 7.42a ↗
            </a>
          </header>

          <main>
            <nav>
              <h2>
                Heroes <em>{heroes.length}</em>
              </h2>
              <input
                type="search"
                placeholder="Find a hero…"
                aria-label="Find hero"
                value={f}
                onChange={(e) => filter(e.target.value)}
              />
              <div className="roshan">
                <div aria-live="polite">
                  Cosmic Roshan{" "}
                  <strong>
                    {wins.length}/{heroes.length}
                  </strong>
                </div>
                <progress
                  aria-label="Puppet King clears"
                  value={wins.length}
                  max={heroes.length}
                />
                <div
                  className="filters"
                  role="group"
                  aria-label="Filter heroes by Cosmic Roshan progress"
                >
                  {[
                    ["All heroes", heroes.length],
                    ["Completed", wins.length],
                    ["Not completed", heroes.length - wins.length],
                  ].map(([name, count]) => (
                    <button
                      key={name}
                      aria-pressed={group === name}
                      onClick={() => {
                        setGroup(name);
                        filter("");
                      }}
                    >
                      {name}
                      <span>{count}</span>
                    </button>
                  ))}
                </div>
              </div>
              <div className="scroll">
                {roster.map((a) => (
                  <div key={a} className="heroRow">
                    <button aria-pressed={a === h} onClick={() => choose(a)}>
                      <Pic h={a} />
                      {a}
                    </button>
                    <button
                      className="clearToggle"
                      aria-pressed={wins.includes(a)}
                      aria-label={"Puppet King clear for " + a}
                      title={
                        (wins.includes(a)
                          ? "Undo Puppet King clear for "
                          : "Mark Puppet King clear for ") + a
                      }
                      onClick={() => toggle(a)}
                    >
                      {wins.includes(a) ? "✓" : "○"}
                    </button>
                  </div>
                ))}
                {!roster.length && (
                  <p role="status">
                    {f
                      ? "No matching heroes"
                      : group === "Completed"
                        ? "No clears yet. Mark a win under All heroes."
                        : "All 31 heroes completed!"}
                  </p>
                )}
              </div>
              <details className="transfer">
                <summary>Transfer clears</summary>
                <p>
                  Enter this code in another browser to merge your clears once.
                </p>
                <div className="line">
                  <code>{code}</code>
                  <button onClick={merge}>Enter code</button>
                </div>
              </details>
            </nav>
            <section>
              <div className="banner">
                <Pic key={h} h={h} />
                <div>
                  <small>
                    {heroes.indexOf(h) < 9 ? "FREE HERO" : "100 COGS"}　 /　{" "}
                    {data.filter((y) => y.direct && eligible(y, h)).length}{" "}
                    ANTIQUES
                  </small>
                  <h2>{h}</h2>
                </div>
              </div>
              <div className="tabs">
                {["Antiques", "Normal & event", "All items"].map((a) => (
                  <button
                    key={a}
                    aria-pressed={a === tab}
                    onClick={() => {
                      category(a);
                      search("");
                    }}
                  >
                    {a}
                  </button>
                ))}
              </div>
              <input
                type="search"
                aria-label="Search items"
                placeholder="Search items or ingredients…"
                value={q}
                onChange={(e) => search(e.target.value)}
              />
              <div className="sortbar">
                <small>
                  {shown.length} RESULTS　 /　{" "}
                  {tab === "Antiques"
                    ? "ELIGIBLE FOR " + h.toUpperCase()
                    : tab === "All items"
                      ? "UNFILTERED"
                      : "GENERAL CATALOG"}
                </small>
                <label>
                  Sort by{" "}
                  <select
                    value={order}
                    onChange={(e) => setOrder(e.target.value)}
                    aria-label="Sort items"
                  >
                    <option value="default">Default</option>
                    <option value="az">Name A–Z</option>
                    <option value="za">Name Z–A</option>
                    <option value="low">Cost ↑ Low to high</option>
                    <option value="high">Cost ↓ High to low</option>
                  </select>
                </label>
              </div>
              <div className="scroll" ref={listRef}>
                {shown.map((y) => (
                  <button
                    className="row"
                    key={y.name}
                    aria-pressed={x === y}
                    onClick={() => open(y)}
                  >
                    <Pic x={y} />
                    <div>
                      {y.name} {plan.includes(y.name) && "✓"}
                      <sub>{status(y)}</sub>
                    </div>
                    <b>{money(y.p)}</b>
                  </button>
                ))}
                {!shown.length &&
                  "No matches. Try All items or clear your search."}
              </div>
            </section>
            <aside>
              <article>
                <div className="line">
                  <small>MY BUILD　 {plan.length} / 6</small>
                  <b>
                    {money(plan.reduce((s, n) => s + byName[n].p, 0))}
                    {plan.some((n) => !byName[n].p) && " + unpriced"}
                  </b>
                </div>
                <div className="slots">
                  {Array.from({ length: 6 }, (_, i) =>
                    plan[i] ? (
                      <button
                        key={plan[i]}
                        title={plan[i]}
                        aria-label={plan[i]}
                        onClick={() => item(byName[plan[i]])}
                      >
                        <Pic x={byName[plan[i]]} />
                      </button>
                    ) : (
                      <span key={i}>{i + 1}</span>
                    ),
                  )}
                </div>
                {plan.length > 0 && (
                  <details>
                    <summary>Build order & removal</summary>
                    {plan.map((n, i) => (
                      <div className="line" key={n}>
                        <button onClick={() => item(byName[n])}>
                          {i + 1}. {n}
                        </button>
                        <button
                          aria-label={"Remove " + n}
                          onClick={() => update(plan.filter((a) => a !== n))}
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </details>
                )}
              </article>
              <article>
                <div className="line">
                  <small>
                    {status(x).toUpperCase()} {x.direct ? "ANTIQUE" : "ITEM"}
                  </small>
                  <b>{money(x.p)}</b>
                </div>
                <div className="title">
                  <Pic key={x.name} x={x} />
                  <h2>{x.name}</h2>
                </div>
                <button
                  className="add"
                  disabled={!eligible(x, h) || (!included && plan.length === 6)}
                  onClick={() =>
                    update(
                      included
                        ? plan.filter((n) => n !== x.name)
                        : [...plan, x.name],
                    )
                  }
                >
                  {included
                    ? "− Remove from build"
                    : !eligible(x, h)
                      ? "Unavailable for " + h
                      : plan.length === 6
                        ? "Build full"
                        : "+ Add to build"}
                </button>
                <button
                  className="quick"
                  aria-pressed={wins.includes(h)}
                  onClick={() => toggle(h)}
                >
                  {wins.includes(h)
                    ? "✓ Puppet King cleared"
                    : "○ Mark Puppet King clear"}{" "}
                  · {h}
                </button>
                {warning && (
                  <p role="alert">
                    Browser storage unavailable. Changes will only last until
                    reload.
                  </p>
                )}
                <ItemDetails name={x.name} />
                <h3>Crafting recipe</h3>
                {x.r ? (
                  x.r.split("/").map((route, i) => (
                    <div key={route}>
                      {i > 0 && <small>OR</small>}
                      {route.split(" + ").map((c) => {
                        let y = byName[c.replace(" ×2", "")];
                        return y ? (
                          <button
                            key={c}
                            className="part"
                            onClick={() => item(y)}
                          >
                            <Pic x={y} />
                            {c}
                            <b>{money(y.p)} ›</b>
                          </button>
                        ) : (
                          <div key={c} className="part">
                            {c.startsWith("Scroll ") ? (
                              <>
                                <Pic
                                  x={{
                                    name: "Recipe scroll",
                                    icon: "recipe",
                                  }}
                                />
                                Recipe scroll<b>{money(+c.slice(7))}</b>
                              </>
                            ) : (
                              <>
                                <Pic
                                  x={{
                                    name: c,
                                    icon: ingredients[c.replace(" ×2", "")],
                                  }}
                                />
                                {c}
                              </>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  ))
                ) : (
                  <p>
                    {x.kind === "Event"
                      ? "Event exclusive. No crafting recipe."
                      : "No combination listed."}
                  </p>
                )}
                {next.length > 0 && (
                  <>
                    <h3>Builds into</h3>
                    {next.map((y) => (
                      <button
                        key={y.name}
                        className="chip"
                        onClick={() => item(y)}
                      >
                        {y.name} ↗
                      </button>
                    ))}
                  </>
                )}
                {x.direct &&
                  [
                    ["Eligible heroes", x.direct],
                    ["Auto-combine only", x.auto],
                  ].map(
                    ([label, list]) =>
                      list.length > 0 && (
                        <div key={label}>
                          <h3>
                            {label} · {list.length}
                          </h3>
                          {list.length === 31
                            ? "All 31 heroes"
                            : list.map((a) => (
                                <button
                                  className="chip"
                                  key={a}
                                  aria-pressed={a === h}
                                  onClick={() => choose(a)}
                                >
                                  {a}
                                </button>
                              ))}
                        </div>
                      ),
                  )}
              </article>
              <p>
                Totals use recipe prices before discounts. Each hero’s build is
                saved separately.
              </p>
            </aside>
          </main>
        </div>
      )}
    </>
  );
}
createRoot(document.getElementById("root")).render(
  <Account>{(user) => <App user={user} />}</Account>,
);
