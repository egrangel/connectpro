"use client";

import { useEffect, useRef, useState } from "react";
import type { KeyboardEvent, MouseEvent } from "react";
import { createPortal, flushSync } from "react-dom";
import { categories, professionals } from "./professionals";
import type { Category, Professional } from "./professionals";
import type { HolodexScene } from "./scene";
import styles from "./holodex.module.css";

const profileIds = professionals.map((profile) => profile.id);
const allCategories = ["All professionals", ...categories] as const;
type Filter = Category | "All professionals";
type IconName = "left" | "right" | "arrow" | "search" | "grid" | "orbit" | "close" | "pin" | "star";

const paths: Record<IconName, string> = {
  left: "m14 6-6 6 6 6",
  right: "m10 6 6 6-6 6",
  arrow: "M5 12h13m-5-5 5 5-5 5",
  search: "M20 20l-4.2-4.2m1.5-4.8a6.3 6.3 0 1 1-12.6 0 6.3 6.3 0 0 1 12.6 0Z",
  grid: "M4 4h6v6H4zm10 0h6v6h-6zM4 14h6v6H4zm10 0h6v6h-6z",
  orbit: "M12 2 3 7v10l9 5 9-5V7zm0 20V12m-9-5 9 5 9-5",
  close: "m6 6 12 12M18 6 6 18",
  pin: "M19 10c0 5-7 10-7 10s-7-5-7-10a7 7 0 1 1 14 0Zm-5 0a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z",
  star: "m12 3 2.7 5.8 6.3.8-4.6 4.5 1.1 6.4-5.5-3-5.5 3 1.1-6.4L3 9.6l6.3-.8Z",
};

function Icon({ name }: { name: IconName }) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill={name === "star" ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]} /></svg>;
}

function Portrait({ profile, eager = false }: { profile: Professional; eager?: boolean }) {
  return (
    // Local 256px WebP portraits are already sized for both card surfaces.
    // eslint-disable-next-line @next/next/no-img-element
    <img className={styles.portrait} src={profile.portrait} width={256} height={256} alt="" loading={eager ? "eager" : "lazy"} draggable={false} />
  );
}

function ProfileCard({ profile, interactive, onOpen }: {
  profile: Professional;
  interactive: boolean;
  onOpen: (profile: Professional) => void;
}) {
  const label = <><span>View profile</span><Icon name="arrow" /></>;
  return (
    <article className={styles.card} data-active={interactive}>
      <div className={styles.cardTop}>
        <Portrait profile={profile} eager={interactive} />
        <span className={styles.rating}><Icon name="star" /><span className="sr-only">Rating </span>{profile.rating.toFixed(1)}</span>
      </div>
      <p className={styles.cardCategory}>{profile.category}</p>
      <h2>{profile.name}</h2>
      <p className={styles.specialty}>{profile.specialty}</p>
      <p className={styles.cardCompany}>{profile.company}</p>
      <p className={styles.cardLocation}><Icon name="pin" />{profile.location}</p>
      <p className={styles.description}>{profile.description}</p>
      {interactive ? (
        <button type="button" className={styles.cardAction} onClick={() => onOpen(profile)} aria-label={`View profile for ${profile.name}`}>{label}</button>
      ) : <span className={styles.cardAction}>{label}</span>}
    </article>
  );
}

export function Holodex() {
  const [category, setCategory] = useState<Filter>("All professionals");
  const [query, setQuery] = useState("");
  const [mode, setMode] = useState<"spatial" | "grid">("spatial");
  const [available, setAvailable] = useState(true);
  const [scene, setScene] = useState<HolodexScene | null>(null);
  const [selected, setSelected] = useState(professionals[0].id);
  const [detail, setDetail] = useState<Professional | null>(null);
  const stage = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);

  const needle = query.trim().toLocaleLowerCase("en");
  const matches = professionals.filter((profile) =>
    (category === "All professionals" || profile.category === category) &&
    (!needle || [profile.name, profile.specialty, profile.category, profile.company, profile.location, profile.description, profile.focus]
      .some((value) => value.toLocaleLowerCase("en").includes(needle))),
  );
  const index = Math.max(0, matches.findIndex(({ id }) => id === selected));
  const active = matches[index];
  const spatial = available && mode === "spatial";
  const matchingIds = matches.map(({ id }) => id).join("|");

  useEffect(() => {
    if (!spatial) return;
    const mount = stage.current;
    if (!mount) return;
    let disposed = false;
    let instance: HolodexScene | undefined;
    const useGrid = () => { if (!disposed) setAvailable(false); };
    void import("./scene").then(({ createHolodexScene }) => {
      if (disposed) return;
      instance = createHolodexScene(mount, profileIds, setSelected, useGrid);
      setScene(instance);
    }).catch(useGrid);
    return () => {
      disposed = true;
      instance?.dispose();
    };
  }, [spatial]);

  useEffect(() => {
    if (spatial) scene?.setCollection(matchingIds ? matchingIds.split("|") : [], active?.id);
  }, [spatial, scene, matchingIds, active?.id]);

  function onKeys(event: KeyboardEvent<HTMLElement>) {
    if (!spatial || !scene || !active || matches.length < 2 || dialog.current?.open) return;
    if (event.target instanceof HTMLElement && event.target.closest("input, [data-hd-filters], [data-hd-view]")) return;
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      scene.move(event.key === "ArrowLeft" ? -1 : 1);
    }
  }

  function openProfile(profile: Professional) {
    flushSync(() => setDetail(profile));
    dialog.current?.showModal();
  }

  function clickBackdrop(event: MouseEvent<HTMLDialogElement>) {
    if (event.target !== event.currentTarget) return;
    const box = event.currentTarget.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) {
      event.currentTarget.close();
    }
  }

  function reset() {
    setCategory("All professionals");
    setQuery("");
    input.current?.focus();
  }

  const viewProfiles = spatial ? professionals : matches;
  const count = `${matches.length} ${matches.length === 1 ? "professional" : "professionals"}`;

  return (
    <div lang="en" className={styles.shell} data-holodex onKeyDown={onKeys}>
      <div className="site-frame">
        <section className={styles.intro} aria-labelledby="holodex-heading">
          <div>
            <h1 id="holodex-heading" className="display-title">Explore the Holodex.</h1>
            <p>Browse professionals by specialty, category, or location.</p>
          </div>
          <form className={styles.search} role="search" onSubmit={(event) => event.preventDefault()}>
            <Icon name="search" />
            <label className="sr-only" htmlFor="holodex-search">Search professionals</label>
            <input ref={input} id="holodex-search" type="search" placeholder="Name, specialty, or location" value={query} onChange={(event) => setQuery(event.target.value)} />
            {query && <button type="button" aria-label="Clear search" onClick={() => { setQuery(""); input.current?.focus(); }}><Icon name="close" /></button>}
          </form>
        </section>

        <div className={styles.toolbar}>
          <nav data-hd-filters className={styles.filters} aria-label="Filter by category">
            {allCategories.map((item) => (
              <button key={item} type="button" aria-pressed={category === item} onClick={() => setCategory(item)}>{item}</button>
            ))}
          </nav>
          <div className={styles.viewToggle} role="group" aria-label="Directory view" data-hd-view>
            <button type="button" aria-label="3D Holodex view" aria-pressed={spatial} disabled={!available} onClick={() => setMode("spatial")}><Icon name="orbit" /><span>Holodex</span></button>
            <button type="button" aria-label="Grid view" aria-pressed={!spatial} onClick={() => { setScene(null); setMode("grid"); }}><Icon name="grid" /><span>Grid</span></button>
          </div>
          <div className={styles.status}>
            <p role="status">{count}</p>
            {!available && <p>3D is unavailable on this device. You can browse all profiles in the grid.</p>}
          </div>
        </div>

        {spatial ? (
          <section className={styles.viewer} aria-label="3D professional directory" aria-describedby="holodex-instructions">
            <p id="holodex-instructions" className="sr-only">Focus the viewer and press Left or Right arrow to change the selected professional. You can also use Previous and Next, or switch to Grid view.</p>
            <div className={styles.stage} ref={stage} tabIndex={0} aria-label="Interactive Holodex">
              {!scene && <p className={styles.loading} role="status">Opening the Holodex…</p>}
              {!active && <div className={styles.empty}><p>No professionals match your filters.</p><button type="button" onClick={reset}>Clear filters</button></div>}
            </div>
            {active && (
              <div className={styles.viewerFoot}>
                <div className={styles.position} aria-live="polite" aria-atomic="true">
                  <span>{String(index + 1).padStart(2, "0")}</span> / {String(matches.length).padStart(2, "0")}
                  <span className="sr-only"> {active.name}</span>
                </div>
                <div className={styles.controls}>
                  <button type="button" aria-label="Previous professional" disabled={!scene || matches.length < 2} onClick={() => scene?.move(-1)}><Icon name="left" /></button>
                  <div className={styles.ticks} aria-hidden="true">{matches.map(({ id }, tick) => <span key={id} data-current={index === tick} />)}</div>
                  <button type="button" aria-label="Next professional" disabled={!scene || matches.length < 2} onClick={() => scene?.move(1)}><Icon name="right" /></button>
                </div>
                <p className={styles.hint}><span>Drag to rotate</span><span>Swipe to rotate</span></p>
              </div>
            )}
          </section>
        ) : matches.length > 0 ? (
          <section className={styles.grid} aria-label="Professional listings">
            {viewProfiles.map((profile) => <ProfileCard key={profile.id} profile={profile} interactive onOpen={openProfile} />)}
          </section>
        ) : (
          <div className={styles.gridEmpty}><div className={styles.empty}><p>No professionals match your filters.</p><button type="button" onClick={reset}>Clear filters</button></div></div>
        )}
        {spatial && scene && viewProfiles.map((profile) => {
          const host = scene.hosts.get(profile.id);
          return host ? createPortal(<ProfileCard profile={profile} interactive={profile.id === active?.id} onOpen={openProfile} />, host, profile.id) : null;
        })}
        <p className={styles.disclosure}>Fictional profiles for demonstration.</p>
      </div>

      <dialog ref={dialog} className={styles.dialog} aria-labelledby="holodex-profile-title" onClick={clickBackdrop}>
        {detail && (
          <div className={styles.detail}>
            <button className={styles.close} aria-label="Close profile" type="button" onClick={() => dialog.current?.close()}><Icon name="close" /></button>
            <Portrait profile={detail} eager />
            <p className={styles.cardCategory}>{detail.category}</p>
            <h2 id="holodex-profile-title">{detail.name}</h2>
            <p className={styles.specialty}>{detail.specialty}</p>
            <dl>
              <div><dt>Company</dt><dd>{detail.company}</dd></div>
              <div><dt>Location</dt><dd>{detail.location}</dd></div>
              <div><dt>Rating</dt><dd><Icon name="star" />{detail.rating.toFixed(1)} / 5</dd></div>
            </dl>
            <h3>About</h3>
            <p>{detail.description}</p>
            <h3>Areas of focus</h3>
            <p>{detail.focus}</p>
          </div>
        )}
      </dialog>
    </div>
  );
}
