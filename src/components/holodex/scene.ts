import {
  EdgesGeometry, Group, LineBasicMaterial, LineSegments, Mesh, MeshBasicMaterial,
  PerspectiveCamera, RingGeometry, Scene, Shape, ShapeGeometry, WebGLRenderer,
  MathUtils, DoubleSide, Color, Raycaster, Vector2,
} from "three";
import { CSS3DObject, CSS3DRenderer } from "three/addons/renderers/CSS3DRenderer.js";

const CARD_WIDTH = 328;
const CARD_HEIGHT = 364;
const UNIT = 0.01;
const TWO_PI = Math.PI * 2;

const clamp = MathUtils.clamp;
const wrap = MathUtils.euclideanModulo;
const nearestOffset = (value: number, count: number) => wrap(value + count / 2, count) - count / 2;

interface SceneCard {
  group: Group;
  host: HTMLElement;
  fill: MeshBasicMaterial;
  edge: LineBasicMaterial;
  offset: number;
  opacity: number;
  index: number;
}

function cardShape() {
  const x = CARD_WIDTH * UNIT / 2;
  const y = CARD_HEIGHT * UNIT / 2;
  const r = .19;
  const shape = new Shape();
  shape.moveTo(-x + r, -y);
  shape.lineTo(x - r, -y);
  shape.quadraticCurveTo(x, -y, x, -y + r);
  shape.lineTo(x, y - r);
  shape.quadraticCurveTo(x, y, x - r, y);
  shape.lineTo(-x + r, y);
  shape.quadraticCurveTo(-x, y, -x, y - r);
  shape.lineTo(-x, -y + r);
  shape.quadraticCurveTo(-x, -y, -x + r, -y);
  return shape;
}

export function createHolodexScene(
  stage: HTMLElement,
  onSelect: (id: string) => void,
  onContextLost: () => void,
) {
  const webgl = new WebGLRenderer({ alpha: true, antialias: false, powerPreference: "low-power" });
  const css = new CSS3DRenderer();
  const threeScene = new Scene();
  const camera = new PerspectiveCamera(34, 1, .1, 100);
  const raycaster = new Raycaster();
  const pointer = new Vector2();
  const cards = new Map<string, SceneCard>();
  const hosts = new Map<string, HTMLElement>();
  const theme = getComputedStyle(stage);
  const primary = new Color(theme.getPropertyValue("--color-primary").trim() || "#1a3d8a");
  const accent = new Color(theme.getPropertyValue("--color-accent").trim() || "#b8741a");
  const edgeColor = primary.clone().lerp(new Color("#ffffff"), .54);
  const media = window.matchMedia("(prefers-reduced-motion: reduce)");
  const geometry = new ShapeGeometry(cardShape(), 8);
  const edges = new EdgesGeometry(geometry);
  const ringGeometry = new RingGeometry(1, 1.005, 64);
  const ringMaterial = new MeshBasicMaterial({ color: accent, transparent: true, opacity: .25, side: DoubleSide, depthWrite: false });
  const floor = new Group();
  for (const scale of [1, 1.4, 1.8]) {
    const ring = new Mesh(ringGeometry, ringMaterial);
    ring.rotation.x = -Math.PI / 2;
    ring.scale.setScalar(scale);
    floor.add(ring);
  }
  threeScene.add(floor);

  webgl.domElement.className = "hd-webgl";
  webgl.domElement.setAttribute("aria-hidden", "true");
  css.domElement.className = "hd-css3d";
  stage.append(webgl.domElement, css.domElement);
  const contextLost = (event: Event) => {
    event.preventDefault();
    onContextLost();
  };
  webgl.domElement.addEventListener("webglcontextlost", contextLost);

  function addCard(id: string) {
    const host = document.createElement("div");
    host.className = "hd-card-host";
    host.dataset.profile = id;
    host.setAttribute("aria-hidden", "true");
    host.style.width = `${CARD_WIDTH}px`;
    host.style.height = `${CARD_HEIGHT}px`;
    const card = new CSS3DObject(host);
    card.scale.setScalar(UNIT);
    card.position.z = .015;
    const fill = new MeshBasicMaterial({ color: primary, transparent: true, depthWrite: false, side: DoubleSide });
    const edge = new LineBasicMaterial({ color: edgeColor, transparent: true, depthWrite: false });
    const group = new Group();
    group.userData.profile = id;
    group.add(new Mesh(geometry, fill), new LineSegments(edges, edge), card);
    group.visible = false;
    threeScene.add(group);
    cards.set(id, { group, host, fill, edge, offset: 0, opacity: 0, index: -1 });
    hosts.set(id, host);
  }

  let collection: string[] = [];
  let phase = 0;
  let target = 0;
  let velocity = 0;
  let selected = "";
  let frame = 0;
  let previousTime = 0;
  let width = 0;
  let height = 0;
  let radius = 4;
  let spacing = .42;
  let desiredSpacing = spacing;
  let dragging = false;
  let wheelTimer = 0;
  let slowFrames = 0;
  let degraded = false;
  let visible = true;
  let disposed = false;
  let gesture: { pointer: number; x: number; y: number; phase: number; time: number; id?: string; active: boolean } | null = null;

  function requestDraw() {
    if (!frame && visible && !disposed) frame = requestAnimationFrame(draw);
  }

  function resize() {
    const box = stage.getBoundingClientRect();
    width = Math.max(1, box.width);
    height = Math.max(1, box.height);
    const compact = width < 660;
    radius = compact ? 3.4 : 4.25;
    camera.aspect = width / height;
    const projectedHeight = Math.min(height * (compact ? .86 : .83), width * (compact ? 1.04 : .61), 384);
    const distance = CARD_HEIGHT * UNIT * height / (2 * Math.tan(MathUtils.degToRad(camera.fov / 2)) * projectedHeight);
    camera.position.set(0, .02, radius + distance);
    camera.updateProjectionMatrix();
    floor.position.set(0, -2.12, radius - .65);
    floor.scale.setScalar(compact ? .72 : 1.12);
    const cap = degraded ? 1 : compact ? 1.35 : 1.7;
    webgl.setPixelRatio(Math.min(window.devicePixelRatio || 1, cap));
    webgl.setSize(width, height, false);
    css.setSize(width, height);
    requestDraw();
  }

  function draw(now: number) {
    frame = 0;
    const elapsed = previousTime ? now - previousTime : 16.7;
    const dt = Math.min(elapsed / 1000, .032);
    previousTime = now;
    const stationary = media.matches;
    if (!dragging) {
      const displacement = target - phase;
      if (stationary || (Math.abs(displacement) < .002 && Math.abs(velocity) < .018)) {
        phase = target;
        velocity = 0;
      } else {
        velocity += (displacement * 148 - velocity * 21) * dt;
        phase += velocity * dt;
      }
    }

    let moving = !dragging && phase !== target;
    const interpolation = stationary ? 1 : 1 - Math.exp(-dt * (dragging ? 32 : 22));
    spacing += (desiredSpacing - spacing) * interpolation;
    if (Math.abs(desiredSpacing - spacing) > .001) moving = true;
    const compact = width < 660;
    const visibleRange = degraded || compact ? 2.1 : 3.12;

    for (const [id, card] of cards) {
      const index = card.index;
      const destination = index < 0 ? card.offset : nearestOffset(index - phase, collection.length);
      const isExposed = index >= 0 && Math.abs(destination) < visibleRange;
      // A wrapped card jumps behind the axle before it becomes visible again.
      if (dragging || card.opacity < .018 || Math.abs(destination - card.offset) > collection.length / 2) card.offset = destination;
      else card.offset += (destination - card.offset) * interpolation;
      const alpha = isExposed ? Math.max(.16, 1 - Math.abs(destination) * .27) : 0;
      card.opacity += (alpha - card.opacity) * interpolation;
      const shown = card.opacity > .018;
      card.group.visible = shown;
      card.host.setAttribute("aria-hidden", String(id !== selected));
      card.host.style.pointerEvents = shown && id === selected ? "auto" : "none";
      if (!shown && alpha === 0) continue;
      if (Math.abs(alpha - card.opacity) > .004 || (isExposed && Math.abs(destination - card.offset) > .004)) moving = true;
      const theta = card.offset * spacing;
      const along = Math.sin(theta) * radius;
      const front = Math.cos(theta);
      const xBias = compact ? .71 : .94;
      const yBias = compact ? .57 : .44;
      const depth = radius * front - Math.abs(theta) * 1.65;
      card.group.position.set(along * xBias, -along * yBias + (1 - front) * .6, depth);
      card.group.rotation.set(theta * .54, theta * -.65, theta * -.15);
      card.host.style.opacity = String(card.opacity);
      card.fill.opacity = card.opacity * .24;
      card.edge.opacity = card.opacity * .57;
    }
    webgl.render(threeScene, camera);
    css.render(threeScene, camera);

    if (moving || dragging) {
      slowFrames = elapsed > 23 ? slowFrames + 1 : Math.max(0, slowFrames - 1);
      if (!degraded && slowFrames > 12) {
        degraded = true;
        resize();
      }
    }
    if (moving) requestDraw();
    else previousTime = 0;
  }

  function snap(next: number, releaseVelocity = 0) {
    if (!collection.length) return;
    target = Math.round(next);
    velocity = media.matches ? 0 : releaseVelocity;
    selected = collection[wrap(target, collection.length)];
    onSelect(selected);
    requestDraw();
  }

  function setCollection(next: string[], preferred?: string) {
    if (collection.length === next.length && collection.every((id, index) => id === next[index])) return false;
    const positions = new Map(next.map((id, index) => [id, index]));
    // Keep the outgoing page long enough to fade. Older cards can be released.
    for (const [id, card] of cards) {
      if (card.index < 0 && !positions.has(id)) {
        card.host.remove();
        card.group.removeFromParent();
        card.fill.dispose();
        card.edge.dispose();
        cards.delete(id);
        hosts.delete(id);
      }
    }
    for (const id of next) {
      if (!cards.has(id)) addCard(id);
    }
    collection = next;
    window.clearTimeout(wheelTimer);
    wheelTimer = 0;
    gesture = null;
    dragging = false;
    delete stage.dataset.dragging;
    const nextIndex = Math.max(0, next.indexOf(preferred ?? selected));
    desiredSpacing = clamp(TWO_PI / Math.max(11, next.length), .34, .55);
    for (const [id, card] of cards) card.index = positions.get(id) ?? -1;
    phase = target = nextIndex;
    velocity = 0;
    selected = next[nextIndex] ?? "";
    requestDraw();
    return true;
  }

  function handleDown(event: PointerEvent) {
    if (!event.isPrimary || event.button !== 0 || collection.length < 2) return;
    const origin = event.target as HTMLElement;
    if (origin.closest("button, a")) return;
    window.clearTimeout(wheelTimer);
    wheelTimer = 0;
    gesture = { pointer: event.pointerId, x: event.clientX, y: event.clientY, phase, time: event.timeStamp, id: origin.closest<HTMLElement>("[data-profile]")?.dataset.profile, active: false };
  }

  function handleMove(event: PointerEvent) {
    if (!gesture || gesture.pointer !== event.pointerId) return;
    const dx = event.clientX - gesture.x;
    const dy = event.clientY - gesture.y;
    if (!gesture.active) {
      if (Math.abs(dy) > 9 && Math.abs(dy) > Math.abs(dx)) {
        gesture = null;
        return;
      }
      if (Math.abs(dx) < 8) return;
      gesture.active = true;
      gesture.phase = phase;
      dragging = true;
      stage.dataset.dragging = "true";
      stage.setPointerCapture(event.pointerId);
    }
    const next = gesture.phase - dx / (width < 660 ? 102 : 146);
    const sample = (next - phase) / Math.max(.008, (event.timeStamp - gesture.time) / 1000);
    velocity = MathUtils.lerp(velocity, clamp(sample, -18, 18), .46);
    phase = next;
    gesture.time = event.timeStamp;
    requestDraw();
  }

  function handleEnd(event: PointerEvent) {
    if (!gesture || gesture.pointer !== event.pointerId) return;
    const { active, time, id } = gesture;
    gesture = null;
    dragging = false;
    delete stage.dataset.dragging;
    if (active) {
      const inertia = event.type === "pointercancel" || event.timeStamp - time > 90 || media.matches ? 0 : velocity;
      snap(phase + clamp(inertia * .16, -2.2, 2.2), inertia);
      return;
    }
    if (event.type !== "pointerup") return;
    const selectedId = id ?? pickCard(event);
    const index = selectedId ? collection.indexOf(selectedId) : -1;
    if (index >= 0) snap(target + nearestOffset(index - target, collection.length));
  }

  function pickCard(event: PointerEvent) {
    const box = stage.getBoundingClientRect();
    pointer.set((event.clientX - box.left) / width * 2 - 1, 1 - (event.clientY - box.top) / height * 2);
    raycaster.setFromCamera(pointer, camera);
    const planes = Array.from(cards.values())
      .filter(({ index, group }) => index >= 0 && group.visible)
      .map(({ group }) => group.children[0]);
    const hit = raycaster.intersectObjects(planes, false)[0];
    return hit?.object.parent?.userData.profile as string | undefined;
  }

  function handleWheel(event: WheelEvent) {
    if (event.ctrlKey || collection.length < 2) return;
    const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
    if (delta === 0) return;
    event.preventDefault();
    if (media.matches) {
      if (wheelTimer) return;
      snap(target + Math.sign(delta));
      wheelTimer = window.setTimeout(() => { wheelTimer = 0; }, 140);
      return;
    }
    const pixels = delta * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? height : 1);
    dragging = true;
    phase += clamp(pixels / 140, -1.15, 1.15);
    requestDraw();
    window.clearTimeout(wheelTimer);
    wheelTimer = window.setTimeout(() => { dragging = false; wheelTimer = 0; snap(phase); }, 105);
  }

  const sizeObserver = new ResizeObserver(resize);
  sizeObserver.observe(stage);
  const viewportObserver = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) requestDraw();
  });
  viewportObserver.observe(stage);
  media.addEventListener("change", requestDraw);
  stage.addEventListener("pointerdown", handleDown);
  stage.addEventListener("pointermove", handleMove);
  stage.addEventListener("pointerup", handleEnd);
  stage.addEventListener("pointercancel", handleEnd);
  stage.addEventListener("lostpointercapture", handleEnd);
  stage.addEventListener("wheel", handleWheel, { passive: false });
  resize();

  return {
    hosts,
    setCollection,
    move: (by: number) => snap(target + by),
    dispose() {
      disposed = true;
      cancelAnimationFrame(frame);
      window.clearTimeout(wheelTimer);
      sizeObserver.disconnect();
      viewportObserver.disconnect();
      media.removeEventListener("change", requestDraw);
      stage.removeEventListener("pointerdown", handleDown);
      stage.removeEventListener("pointermove", handleMove);
      stage.removeEventListener("pointerup", handleEnd);
      stage.removeEventListener("pointercancel", handleEnd);
      stage.removeEventListener("lostpointercapture", handleEnd);
      stage.removeEventListener("wheel", handleWheel);
      webgl.domElement.removeEventListener("webglcontextlost", contextLost);
      for (const card of cards.values()) {
        card.fill.dispose();
        card.edge.dispose();
      }
      geometry.dispose();
      edges.dispose();
      ringGeometry.dispose();
      ringMaterial.dispose();
      webgl.dispose();
      webgl.forceContextLoss();
      webgl.domElement.remove();
      css.domElement.remove();
    },
  };
}

export type HolodexScene = ReturnType<typeof createHolodexScene>;
