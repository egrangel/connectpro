"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import type { KeyboardEvent, MouseEvent, ReactNode } from "react";
import { createPortal, flushSync } from "react-dom";
import { canOptimizeImage } from "@/lib/images";
import { categories, professionals } from "./professionals";
import type { Category, Professional } from "./professionals";
import type { HolodexScene } from "./scene";
import styles from "./holodex.module.css";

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
  if (!profile.portrait) {
    return <span className={`${styles.portrait} ${styles.initial}`} aria-hidden="true">{profile.name.slice(0, 1).toLocaleUpperCase("pt-BR")}</span>;
  }
  if (profile.href) {
    return <Image className={styles.portrait} src={profile.portrait} width={104} height={104} alt="" loading={eager ? "eager" : "lazy"} unoptimized={!canOptimizeImage(profile.portrait)} draggable={false} />;
  }
  return (
    // Local 256px WebP portraits are already sized for both card surfaces.
    // eslint-disable-next-line @next/next/no-img-element
    <img className={styles.portrait} src={profile.portrait} width={256} height={256} alt="" loading={eager ? "eager" : "lazy"} draggable={false} />
  );
}

function ProfileCard({ profile, interactive, onOpen, copy }: {
  profile: Professional;
  interactive: boolean;
  onOpen: (profile: Professional) => void;
  copy: typeof messages.en;
}) {
  const label = <><span>{copy.open}</span><Icon name="arrow" /></>;
  return (
    <article className={styles.card} data-active={interactive}>
      <div className={styles.cardTop}>
        <Portrait profile={profile} eager={interactive} />
        {profile.rating !== undefined && <span className={styles.rating}><Icon name="star" /><span className="sr-only">{copy.rating} </span>{profile.rating.toFixed(1)}</span>}
      </div>
      <p className={styles.cardCategory}>{profile.category}</p>
      <h2 title={profile.name}>{profile.name}</h2>
      {profile.specialty && <p className={styles.specialty}>{profile.specialty}</p>}
      {profile.company && <p className={styles.cardCompany}>{profile.company}</p>}
      {profile.location && <p className={styles.cardLocation}><Icon name="pin" />{profile.location}</p>}
      <p className={styles.description}>{profile.description}</p>
      {interactive ? (
        <button type="button" className={styles.cardAction} onClick={() => onOpen(profile)} aria-label={`${copy.openFor} ${profile.name}`}>{label}</button>
      ) : <span className={styles.cardAction}>{label}</span>}
    </article>
  );
}

const messages = {
  en: {
    available: "3D is unavailable on this device. You can browse all profiles in the grid.",
    directory: "3D professional directory", instructions: "Focus the viewer and use the arrow keys or Previous and Next to browse. You can also switch to Grid.",
    stage: "Interactive Holodex", loading: "Opening the Holodex…", view: "Directory view",
    spatial: "3D Holodex view", grid: "Grid", gridLabel: "Grid view",
    prev: "Previous professional", next: "Next professional", drag: "Drag to rotate", swipe: "Swipe to rotate",
    open: "View profile", openFor: "View profile for", close: "Close profile", company: "Company", location: "Location", rating: "Rating", about: "About", focus: "Areas of focus",
  },
  pt: {
    available: "Visualização 3D indisponível neste dispositivo. Os anúncios estão disponíveis em grade.",
    directory: "Diretório de profissionais em 3D", instructions: "Use as setas do teclado ou os botões Anterior e Próximo para explorar. Também é possível alternar para Grade.",
    stage: "Holodex interativo", loading: "Carregando o Holodex…", view: "Visualização do diretório",
    spatial: "Visualização Holodex 3D", grid: "Grade", gridLabel: "Visualização em grade",
    prev: "Profissional anterior", next: "Próximo profissional", drag: "Arraste para girar", swipe: "Deslize para girar",
    open: "Ver perfil", openFor: "Ver perfil de", close: "Fechar perfil", company: "Empresa", location: "Localização", rating: "Avaliação", about: "Sobre", focus: "Áreas de atuação",
  },
};

interface Directory {
  profiles: Professional[];
  heading: string;
  summary: string;
  count: string;
  search: ReactNode;
  filters: ReactNode;
  sort?: ReactNode;
  grid: ReactNode;
  empty: ReactNode;
}

export function Holodex({ directory }: { directory?: Directory } = {}) {
  const copy = directory ? messages.pt : messages.en;
  const [category, setCategory] = useState<Filter>("All professionals");
  const [query, setQuery] = useState("");
  const [mode, setMode] = useState<"spatial" | "grid">("spatial");
  const [available, setAvailable] = useState(true);
  const [scene, setScene] = useState<HolodexScene | null>(null);
  const [renderedProfiles, setRenderedProfiles] = useState<Professional[]>([]);
  const [selected, setSelected] = useState(professionals[0].id);
  const [detail, setDetail] = useState<Professional | null>(null);
  const stage = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);

  const matches = useMemo(() => {
    if (directory) return directory.profiles;
    const needle = query.trim().toLocaleLowerCase("en");
    return professionals.filter((profile) =>
      (category === "All professionals" || profile.category === category) &&
      (!needle || [profile.name, profile.specialty, profile.category, profile.company, profile.location, profile.description, profile.focus]
        .some((value) => value?.toLocaleLowerCase("en").includes(needle))),
    );
  }, [directory, category, query]);
  const profilesById = useMemo(() => new Map(matches.map((profile) => [profile.id, profile])), [matches]);
  const index = Math.max(0, matches.findIndex(({ id }) => id === selected));
  const active = matches[index];
  const spatial = available && mode === "spatial";
  const mountScene = spatial && Boolean(active || scene);

  useEffect(() => {
    if (!mountScene) return;
    const mount = stage.current;
    if (!mount) return;
    let disposed = false;
    let instance: HolodexScene | undefined;
    const useGrid = () => { if (!disposed) setAvailable(false); };
    void import("./scene").then(({ createHolodexScene }) => {
      if (disposed) return;
      instance = createHolodexScene(mount, setSelected, useGrid);
      setScene(instance);
    }).catch(useGrid);
    return () => {
      disposed = true;
      instance?.dispose();
    };
  }, [mountScene]);

  useEffect(() => {
    if (!spatial || !scene?.setCollection(matches.map(({ id }) => id), active?.id)) return;
    let stale = false;
    queueMicrotask(() => {
      if (stale) return;
      setRenderedProfiles((previous) => {
        const retained = new Map(previous.filter(({ id }) => scene.hosts.has(id)).map((profile) => [profile.id, profile]));
        for (const profile of matches) retained.set(profile.id, profile);
        return Array.from(retained.values());
      });
    });
    return () => { stale = true; };
  }, [spatial, scene, matches, active?.id]);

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

  const count = directory?.count ?? `${matches.length} ${matches.length === 1 ? "professional" : "professionals"}`;

  return (
    <div lang={directory ? "pt-BR" : "en"} className={styles.shell} data-holodex onKeyDown={onKeys}>
      <div className="site-frame" id={directory ? "listagens" : undefined}>
        <section className={styles.intro} aria-labelledby="holodex-heading">
          <div>
            <h1 id="holodex-heading" className="display-title">{directory?.heading ?? "Explore the Holodex."}</h1>
            <p>{directory?.summary ?? "Browse professionals by specialty, category, or location."}</p>
          </div>
          {directory?.search ?? <form className={styles.search} role="search" onSubmit={(event) => event.preventDefault()}>
            <Icon name="search" />
            <label className="sr-only" htmlFor="holodex-search">Search professionals</label>
            <input ref={input} id="holodex-search" type="search" placeholder="Name, specialty, or location" value={query} onChange={(event) => setQuery(event.target.value)} />
            {query && <button type="button" aria-label="Clear search" onClick={() => { setQuery(""); input.current?.focus(); }}><Icon name="close" /></button>}
          </form>}
        </section>

        <div className={styles.toolbar}>
          {directory ? <div data-hd-filters className={styles.filters}>{directory.filters}</div> : <nav data-hd-filters className={styles.filters} aria-label="Filter by category">
            {allCategories.map((item) => (
              <button key={item} type="button" aria-pressed={category === item} onClick={() => setCategory(item)}>{item}</button>
            ))}
          </nav>}
          {active && (!directory || scene || !spatial) && <div className={styles.viewToggle} role="group" aria-label={copy.view} data-hd-view>
            <button type="button" aria-label={copy.spatial} aria-pressed={spatial} disabled={!available} onClick={() => setMode("spatial")}><Icon name="orbit" /><span>Holodex</span></button>
            <button type="button" aria-label={copy.gridLabel} aria-pressed={!spatial} onClick={() => { setScene(null); setMode("grid"); }}><Icon name="grid" /><span>{copy.grid}</span></button>
          </div>}
          <div className={styles.status}>
            <p role="status">{count}</p>
            {!available && <p>{copy.available}</p>}
            {directory?.sort}
          </div>
        </div>

        {spatial && (active || scene) && (
          <section hidden={!active || Boolean(directory && !scene)} className={styles.viewer} aria-label={copy.directory} aria-describedby="holodex-instructions">
            <p id="holodex-instructions" className="sr-only">{copy.instructions}</p>
            <div className={styles.stage} ref={stage} role="group" tabIndex={0} aria-label={copy.stage}>
              {!scene && <p className={styles.loading} role="status">{copy.loading}</p>}
            </div>
            {active && (
              <div className={styles.viewerFoot}>
                <div className={styles.position} aria-live="polite" aria-atomic="true">
                  <span>{String(index + 1).padStart(2, "0")}</span> / {String(matches.length).padStart(2, "0")}
                  <span className="sr-only"> {active.name}</span>
                </div>
                <div className={styles.controls}>
                  <button type="button" aria-label={copy.prev} disabled={!scene || matches.length < 2} onClick={() => scene?.move(-1)}><Icon name="left" /></button>
                  <div className={styles.ticks} aria-hidden="true">{matches.map(({ id }, tick) => <span key={id} data-current={index === tick} />)}</div>
                  <button type="button" aria-label={copy.next} disabled={!scene || matches.length < 2} onClick={() => scene?.move(1)}><Icon name="right" /></button>
                </div>
                {matches.length > 1 && <p className={styles.hint}><span>{copy.drag}</span><span>{copy.swipe}</span></p>}
              </div>
            )}
          </section>
        )}
        {active && (!spatial || (directory && !scene)) && (directory ? directory.grid : (
          <section className={styles.grid} aria-label="Professional listings">
            {matches.map((profile) => <ProfileCard key={profile.id} profile={profile} interactive onOpen={openProfile} copy={copy} />)}
          </section>
        ))}
        {!active && (directory?.empty ?? <div className={styles.gridEmpty}><div className={styles.empty}><p>No professionals match your filters.</p><button type="button" onClick={reset}>Clear filters</button></div></div>)}
        {spatial && scene && renderedProfiles.map((profile) => {
          const host = scene.hosts.get(profile.id);
          return host ? createPortal(<ProfileCard profile={profilesById.get(profile.id) ?? profile} interactive={profile.id === active?.id} onOpen={openProfile} copy={copy} />, host, profile.id) : null;
        })}
        {!directory && <p className={styles.disclosure}>Fictional profiles for demonstration.</p>}
      </div>

      <dialog ref={dialog} className={styles.dialog} aria-labelledby="holodex-profile-title" onClick={clickBackdrop}>
        {detail && (
          <div className={styles.detail}>
            <button className={styles.close} aria-label={copy.close} type="button" onClick={() => dialog.current?.close()}><Icon name="close" /></button>
            <Portrait profile={detail} eager />
            <p className={styles.cardCategory}>{detail.category}</p>
            <h2 id="holodex-profile-title">{detail.name}</h2>
            {detail.specialty && <p className={styles.specialty}>{detail.specialty}</p>}
            {(detail.company || detail.location || detail.rating !== undefined) && <dl>
              {detail.company && <div><dt>{copy.company}</dt><dd>{detail.company}</dd></div>}
              {detail.location && <div><dt>{copy.location}</dt><dd>{detail.location}</dd></div>}
              {detail.rating !== undefined && <div><dt>{copy.rating}</dt><dd><Icon name="star" />{detail.rating.toFixed(1)} / 5</dd></div>}
            </dl>}
            <h3>{copy.about}</h3>
            <p>{detail.description}</p>
            {detail.focus && <><h3>{copy.focus}</h3><p>{detail.focus}</p></>}
            {detail.href && <Link className="site-button mt-5" href={detail.href} onClick={() => dialog.current?.close()}>Ver perfil completo e contatos</Link>}
          </div>
        )}
      </dialog>
    </div>
  );
}
