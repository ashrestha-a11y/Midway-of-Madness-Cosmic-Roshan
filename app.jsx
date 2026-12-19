import pools from "./hero-pools.json";
import { Account, useProgress, suggestionKeys } from "./cloud";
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
  pools[h].antiques.includes(x.name) || pools[h].normal.includes(x.name);
const matchesTab = (x, h, tab) =>
  eligible(x, h) &&
  (tab === "All items" ||
    (tab === "Antiques"
      ? x.kind === "Final"
      : x.kind === "Normal" || x.kind === "Event"));
const poolHeroes = (x) => heroes.filter((h) => eligible(x, h));
const components = Object.fromEntries(
  heroes.map((h) => {
    const names = new Set();
    function walk(x) {
      if (!x || names.has(x.name)) return;
      names.add(x.name);
      for (const raw of x.r.split(/ \+ |\//))
        walk(byName[raw.replace(/ ×\d+$/, "")]);
    }
    data.filter((x) => eligible(x, h)).forEach(walk);
    return [h, names];
  }),
);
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
const basePrices = {
  "Drum of Endurance": 1625,
  "Belt of Strength": 450,
  "Blade of Alacrity": 1000,
  "Blades of Attack": 450,
  "Orb of Blight": 300,
  "Blitz Knuckles": 1000,
  "Boots of Speed": 500,
  "Band of Elvenskin": 450,
  Broadsword: 1000,
  "Broom Handle": 600,
  Buckler: 425,
  Chainmail: 500,
  "Chasm Stone": 900,
  Circlet: 155,
  Claymore: 1350,
  Cloak: 900,
  Crown: 450,
  "Demon Edge": 2200,
  Diadem: 1000,
  Eaglesong: 2800,
  "Energy Booster": 800,
  "Fluffy Hat": 250,
  "Gauntlets of Strength": 140,
  "Ghost Scepter": 1500,
  "Gloves of Haste": 450,
  Headdress: 425,
  "Helm of Iron Will": 975,
  Hyperstone: 2000,
  "Morbid Mask": 900,
  "Mantle of Intelligence": 140,
  "Mithril Hammer": 1600,
  "Mystic Staff": 2800,
  "Oblivion Staff": 1625,
  "Ogre Axe": 1000,
  "Orb of Frost": 300,
  "Orb of Venom": 350,
  Pavise: 1250,
  Perseverance: 1400,
  Platemail: 1400,
  "Point Booster": 1200,
  Quarterstaff: 900,
  "Quelling Blade": 100,
  Reaver: 2800,
  "Sacred Relic": 3400,
  "Ring of Basilius": 425,
  "Ring of Health": 700,
  "Ring of Protection": 175,
  "Ring of Regen": 175,
  "Ring of Tarrasque": 1700,
  "Robe of the Magi": 450,
  "Shadow Amulet": 900,
  Shawl: 450,
  "Slippers of Agility": 140,
  "Sage's Mask": 175,
  "Soul Booster": 3000,
  "Specialist's Array": 2550,
  Splintmail: 950,
  "Staff of Wizardry": 1000,
  "Talisman of Evasion": 1300,
  "Tiara of Selemene": 1700,
  "Ultimate Orb": 2800,
  "Vampire Fangs": 1850,
  "Vitality Booster": 1000,
  "Void Stone": 700,
  "Voodoo Mask": 650,
  "Wind Lace": 225,
  "Wizard Hat": 250,
};
const treeStyle = `
.recipeTree{position:fixed;z-index:9999;width:min(384px,calc(100vw - 20px));max-height:calc(100dvh - 20px);overflow:auto;overscroll-behavior:contain;border:1px solid #9f8555;border-radius:13px;background:linear-gradient(150deg,#1b2a32,#0a1217 75%);box-shadow:0 14px 46px #000b;padding:28px 10px 10px;color:#e6efeb;text-align:center}
.recipeTree .closeTree{position:absolute;right:5px;top:4px;color:#c9d7d7;font-size:20px;padding:2px 9px}
.recipeTree small{display:block;color:#eaca90;margin:2px 0 7px}
.treeLine{display:flex;justify-content:center;align-items:flex-start;gap:3px}
.treeNode{display:flex;overflow:hidden;flex-direction:column;align-items:center;gap:4px;flex:1;min-width:0;max-width:110px;padding:4px 1px;font:500 12px/1.2 system-ui;overflow-wrap:anywhere;text-align:center}
.treeNode .pic{width:min(48px,100%);height:auto;aspect-ratio:1.37;border:1px solid #88734c}
.recipeTree button.treeNode:hover,.recipeTree button.treeNode:focus-visible{background:#334843;color:#a1f6d9}
.treeLink{display:block;width:100%;height:20px}
.treeRoot{display:flex;align-items:center;justify-content:center;gap:12px;padding:10px;background:#21343b;border:1px solid #91794e;border-radius:9px;text-align:left;font:20px Georgia}
.treeRoot .pic{width:65px;height:48px;box-shadow:0 0 13px #eab45b44;border:1px solid #edc379}
.recipeTree .treePrice,.treeRoot b{color:#ffd16b;font-variant-numeric:tabular-nums}.recipeTree .treePrice{margin:0;font:bold 12px/1.3 system-ui;white-space:nowrap}.treeLine:has(>:nth-child(6)) .treePrice{font-size:10px}.treeRoot b{display:block;margin:3px 0 0}
.recipeTree .muted{color:#9aafb4;font-size:12px;margin:4px 0 10px}
.treeRoutes{display:flex;align-items:center;justify-content:center;gap:4px;margin-top:8px}
.treeRoutes button{padding:4px 8px;font-size:12px}
.treeOpen{color:#9fe5d2;font-size:12px;padding:5px;border:1px solid #41625e;margin-left:auto;flex:none}
.recipeTree img,[data-tree] img{-webkit-touch-callout:none;user-select:none}
@media(max-width:500px){.treeNode{font-size:11px}.treeRoot{font-size:17px}}
`;
const baseName = (s) => s.replace(/ ×\d+$/, "");
const upgrades = (name, h) =>
  data.filter(
    (y) =>
      components[h].has(y.name) &&
      y.r.split(/ \+ |\//).some((c) => baseName(c) === name),
  );
function Preview({ anchor, close, hold, leave, select, h }) {
  const [route, setRoute] = state(0);
  const panel = React.useRef(null);
  const name = anchor.name,
    root = byName[name] || {
      name,
      icon: ingredients[name],
      p: basePrices[name],
    };
  const routes = (root.r || "")
    .split("/")
    .map((r) => r.trim())
    .filter(Boolean);
  const parts = (routes[route] || "").split(" + ").filter(Boolean);
  const parents = upgrades(name, h).map((y) => y.name);
  React.useLayoutEffect(() => {
    const box = panel.current,
      rect = anchor.el.getBoundingClientRect();
    function place() {
      const w = box.offsetWidth,
        h = box.offsetHeight;
      const left =
        rect.right + w + 18 < innerWidth
          ? rect.right + 8
          : rect.left > w + 18
            ? rect.left - w - 8
            : (innerWidth - w) / 2;
      box.style.left = Math.max(10, left) + "px";
      box.style.top =
        Math.max(
          10,
          Math.min(innerHeight - h - 10, rect.top + (rect.height - h) / 2),
        ) + "px";
    }
    place();
    const observer = new ResizeObserver(place);
    observer.observe(box);
    const outside = (e) => {
      if (!box.contains(e.target) && !anchor.el.contains(e.target)) close();
    };
    const escape = (e) => {
      if (e.key === "Escape") close();
    };
    document.addEventListener("pointerdown", outside, true);
    document.addEventListener("focusin", outside, true);
    document.addEventListener("scroll", outside, true);
    window.addEventListener("resize", close);
    document.addEventListener("keydown", escape);
    return () => {
      observer.disconnect();
      document.removeEventListener("pointerdown", outside, true);
      document.removeEventListener("focusin", outside, true);
      document.removeEventListener("scroll", outside, true);
      window.removeEventListener("resize", close);
      document.removeEventListener("keydown", escape);
    };
  }, [anchor]);
  function links(count, up) {
    return (
      <svg
        aria-hidden="true"
        className="treeLink"
        viewBox="0 0 100 20"
        preserveAspectRatio="none"
      >
        {Array.from({ length: count }, (_, i) => (
          <line
            key={i}
            x1="50"
            y1={up ? 20 : 0}
            x2={50 + (i - (count - 1) / 2) * Math.min(100 / count, 31)}
            y2={up ? 0 : 20}
            stroke="#b69455"
            strokeWidth="1.2"
            vectorEffect="non-scaling-stroke"
          />
        ))}
      </svg>
    );
  }
  function node(label, i, isPart = false) {
    const n = baseName(label),
      scroll = n.startsWith("Scroll "),
      y = byName[n];
    const obj = y || { name: n, icon: scroll ? "recipe" : ingredients[n] };
    const count = Number(label.match(/ ×(\d+)$/)?.[1] || 1);
    const shopOptic = isPart && name === "Telescope" && n === "Keen Optic";
    const unit = scroll
      ? Number(n.slice(7))
      : shopOptic
        ? 600
        : (y?.p ?? basePrices[n]);
    const body = (
      <>
        <Pic x={obj} />
        <span>{scroll ? "Scroll" : label}</span>
        <strong className="treePrice">{money(unit * count)}</strong>
        {shopOptic && <span>Shop price</span>}
      </>
    );
    return y ? (
      <button
        className="treeNode"
        key={i}
        onClick={() => {
          close();
          select(y);
        }}
      >
        {body}
      </button>
    ) : (
      <div key={i} className="treeNode">
        {body}
      </div>
    );
  }
  return (
    <div
      ref={panel}
      id="item-preview"
      role="region"
      aria-label={name + " recipe preview"}
      className="recipeTree"
      onPointerEnter={hold}
      onPointerLeave={(e) => {
        if (e.pointerType === "mouse") leave();
      }}
    >
      <button
        aria-label="Close recipe preview"
        className="closeTree"
        onClick={close}
      >
        ×
      </button>
      {parents.length > 0 && (
        <>
          <div className="treeLine">
            {parents.map((label, i) => node(label, i))}
          </div>
          {links(parents.length, true)}
        </>
      )}
      <div className="treeRoot">
        <Pic x={root} />
        <div>
          {name}
          {root.p > 0 && <b>{money(root.p)}</b>}
        </div>
      </div>
      {routes.length > 1 && (
        <div className="treeRoutes">
          {routes.map((r, i) => (
            <button
              key={r}
              aria-pressed={route === i}
              onClick={() => setRoute(i)}
            >
              Route {i + 1}
            </button>
          ))}
        </div>
      )}
      {parts.length > 0 && (
        <>
          {links(parts.length, false)}
          <div className="treeLine">
            {parts.map((label, i) => node(label, i, true))}
          </div>
        </>
      )}
    </div>
  );
}
function usePreview(select, h) {
  const [anchor, setAnchor] = state(null);
  const timer = React.useRef(),
    pressed = React.useRef(null);
  function hold() {
    clearTimeout(timer.current);
  }
  function close() {
    hold();
    setAnchor(null);
  }
  function leave() {
    hold();
    timer.current = setTimeout(close, 230);
  }
  React.useEffect(() => () => hold(), []);
  function bind(name) {
    const show = (el, ms) => {
      if (anchor && anchor.el !== el) setAnchor(null);
      hold();
      timer.current = setTimeout(() => {
        if (el.isConnected) setAnchor({ el, name });
      }, ms);
    };
    return {
      "data-tree": name,
      "aria-describedby": anchor?.name === name ? "item-preview" : undefined,
      onPointerEnter: (e) => {
        if (e.pointerType === "mouse") show(e.currentTarget, 235);
      },
      onPointerLeave: (e) => {
        if (e.pointerType === "mouse") leave();
      },
      onFocus: (e) => {
        if (e.currentTarget.matches(":focus-visible")) show(e.currentTarget, 0);
      },
      onPointerDown: (e) => {
        pressed.current = null;
        hold();
        if (e.pointerType === "touch") {
          const el = e.currentTarget;
          timer.current = setTimeout(() => {
            pressed.current = el;
            setAnchor({ el, name });
          }, 440);
        }
      },
      onPointerCancel: hold,
      onPointerUp: hold,
      onContextMenu: (e) => {
        if (pressed.current) e.preventDefault();
      },
      onClickCapture: (e) => {
        if (pressed.current === e.currentTarget) {
          pressed.current = null;
          e.preventDefault();
          e.stopPropagation();
        } else close();
      },
    };
  }
  return {
    bind,
    showTree: (el, name) => {
      hold();
      setAnchor({ el, name });
    },
    preview: (
      <>
        <style>{treeStyle}</style>
        {anchor && (
          <Preview
            key={anchor.name}
            {...{ anchor, close, leave, hold, select, h }}
          />
        )}
      </>
    ),
  };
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
  const { bind, showTree, preview } = usePreview(open, h);
  const plan = plans[h] || [],
    included = plan.includes(x.name);
  const keys = suggestionKeys(h);
  const suggested = [...new Set(keys.flatMap((key) => plans[key] || []))];
  const picked = suggested.includes(x.name);
  function suggest(list) {
    if (list.length > 12) return;
    change(wins, {
      ...plans,
      [keys[0]]: list.slice(0, 6),
      [keys[1]]: list.slice(6),
    });
  }
  function update(list) {
    let p = { ...plans, [h]: list };
    change(wins, p);
  }
  function choose(n) {
    hero(n);
    search("");
    filter("");
    if (!matchesTab(x, n, tab)) item(data.find((y) => matchesTab(y, n, tab)));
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
      matchesTab(y, h, tab) &&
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
  const next = upgrades(x.name, h);
  const status = (y) =>
    y.auto?.includes(h)
      ? "Auto-combine only"
      : !eligible(y, h)
        ? components[h].has(y.name)
          ? "Recipe component"
          : "Outside hero pool"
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
                      if (!matchesTab(x, h, a))
                        item(data.find((y) => matchesTab(y, h, a)));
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
                  {shown.length} RESULTS　 /　 {h.toUpperCase()}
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
                    {...bind(y.name)}
                    key={y.name}
                    aria-pressed={x === y}
                    onClick={() => open(y)}
                  >
                    <Pic x={y} />
                    <div>
                      {y.name} {plan.includes(y.name) && "✓"}{" "}
                      {suggested.includes(y.name) && (
                        <span
                          title="Suggested item"
                          style={{ color: "#ffd16b" }}
                        >
                          ★
                        </span>
                      )}
                      <sub>{status(y)}</sub>
                    </div>
                    <b>{money(y.p)}</b>
                  </button>
                ))}
                {!shown.length &&
                  "No matches in this hero’s pool. Try clearing your search."}
              </div>
            </section>
            <aside>
              {[true, false].map((isSuggested) => {
                const list = isSuggested ? suggested : plan;
                const limit = isSuggested ? 12 : 6;
                return (
                  <article
                    key={String(isSuggested)}
                    aria-label={isSuggested ? "Item Suggestions" : "My build"}
                  >
                    <div className="line">
                      <small>
                        {isSuggested ? "ITEM SUGGESTIONS" : "MY BUILD"}
                        {"　"}
                        {list.length} / {limit}
                      </small>
                      <b>
                        {money(list.reduce((sum, n) => sum + byName[n].p, 0))}
                        {list.some((n) => !byName[n].p) && " + unpriced"}
                      </b>
                    </div>
                    <div className="slots">
                      {Array.from({ length: limit }, (_, i) => {
                        const n = list[i];
                        return n ? (
                          <button
                            key={n}
                            {...bind(n)}
                            aria-label={n}
                            onClick={() => item(byName[n])}
                          >
                            <Pic x={byName[n]} />
                          </button>
                        ) : (
                          <span key={i}>{i + 1}</span>
                        );
                      })}
                    </div>
                    {list.length > 0 && (
                      <details key={h}>
                        <summary>
                          {isSuggested
                            ? "Manage suggestions"
                            : "Build order & removal"}
                        </summary>
                        {list.map((n, i) => (
                          <div className="line" key={n}>
                            <button
                              {...bind(n)}
                              onClick={() => item(byName[n])}
                            >
                              {i + 1}. {n}
                              {!eligible(byName[n], h) && " · Outside pool"}
                            </button>
                            {isSuggested && (
                              <button
                                style={{ marginLeft: "auto", color: "#8ee1ca" }}
                                disabled={
                                  plan.includes(n) ||
                                  plan.length >= 6 ||
                                  !eligible(byName[n], h)
                                }
                                onClick={() => update([...plan, n])}
                              >
                                {plan.includes(n)
                                  ? "✓ In build"
                                  : plan.length >= 6
                                    ? "Full"
                                    : "+ Build"}
                              </button>
                            )}
                            <button
                              aria-label={
                                "Remove " +
                                n +
                                (isSuggested ? " from suggestions" : "")
                              }
                              onClick={() =>
                                (isSuggested ? suggest : update)(
                                  list.filter((a) => a !== n),
                                )
                              }
                            >
                              ×
                            </button>
                          </div>
                        ))}
                      </details>
                    )}
                  </article>
                );
              })}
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
                  <button
                    className="treeOpen"
                    {...bind(x.name)}
                    onClick={(e) => showTree(e.currentTarget, x.name)}
                  >
                    Recipe tree
                  </button>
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
                  className="suggest"
                  style={{
                    width: "100%",
                    justifyContent: "center",
                    marginTop: 8,
                    color: "#ffda8d",
                    borderColor: "#847042",
                    background: picked ? "#413522" : "#20282b",
                  }}
                  aria-pressed={picked}
                  disabled={
                    !picked && (!eligible(x, h) || suggested.length >= 12)
                  }
                  onClick={() =>
                    suggest(
                      picked
                        ? suggested.filter((n) => n !== x.name)
                        : [...suggested, x.name],
                    )
                  }
                >
                  {picked
                    ? "− Remove from suggestions"
                    : !eligible(x, h)
                      ? "Unavailable for " + h
                      : suggested.length >= 12
                        ? "Suggestions full"
                        : "☆ Add to suggestions"}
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
                            {...bind(y.name)}
                            onClick={() => item(y)}
                          >
                            <Pic x={y} />
                            {c}
                            <b>{money(y.p)} ›</b>
                          </button>
                        ) : (
                          <div
                            key={c}
                            className="part"
                            {...(c.startsWith("Scroll ")
                              ? {}
                              : { ...bind(baseName(c)), tabIndex: 0 })}
                          >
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
                    <h3>Upgrades</h3>
                    {next.map((y) => (
                      <button
                        key={y.name}
                        className="chip"
                        {...bind(y.name)}
                        onClick={() => item(y)}
                      >
                        {y.name} ↗
                      </button>
                    ))}
                  </>
                )}
                {[
                  ["Eligible heroes", poolHeroes(x)],
                  ["Auto-combine only", x.auto || []],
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
          {preview}
        </div>
      )}
    </>
  );
}
createRoot(document.getElementById("root")).render(
  <Account>{(user) => <App user={user} />}</Account>,
);
