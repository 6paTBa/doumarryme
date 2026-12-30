import { createParticles } from "./particles";
import { useLayoutEffect, useRef, useState, type PointerEvent } from "react";
import "./gifts.css";

const CODE_FOR_HIM = "XXX-XXX-XXX-1234";
const CODE_FOR_HER = "XXX-XXX-XXX-1234";

const cards = [
  { title: "Егорику", color: "blue", code: CODE_FOR_HIM },
  { title: "Лере", color: "rose", code: CODE_FOR_HER },
];
type Card = (typeof cards)[number];

function Front({ card }: { card: Card }) {
  return (
    <span className="face front">
      <strong>{card.title}</strong>
      <svg viewBox="0 0 84 40" aria-hidden="true">
        <rect
          x="1"
          y="1"
          width="50"
          height="38"
          rx="7"
          fill="#f3d9a1"
          stroke="none"
        />
        <path
          stroke="#987642"
          strokeWidth="1"
          d="M14 1L20 10H32L38 1M14 39L20 30H32L38 39M20 10V30M32 10V30M1 14H20M1 25H20M32 14H51M32 25H51"
        />
        <path d="M62 15Q65 20 62 25M67 12Q72 20 67 28M72 9Q79 20 72 31M77 6Q86 20 77 34" />
      </svg>
      <span>••••　••••　••••　2027</span>
      <svg className="star" viewBox="-50 -50 100 100" aria-hidden="true">
        {Array.from({ length: 12 }, (_, i) => (
          <path
            key={i}
            transform={`rotate(${i * 30})`}
            d="M0 0L-5-21 0-48 5-21Z M-10-37L0-28 10-37 M-9-24L0-15 9-24"
          />
        ))}
      </svg>
    </span>
  );
}

function Foil({ reveal, dust }: {
  reveal: () => void;
  dust: (x: number, y: number) => void;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const erased = useRef(0);
  const last = useRef<{ x: number; y: number } | null>(null);
  useLayoutEffect(() => {
    const ctx = ref.current!.getContext("2d", { willReadFrequently: true })!;
    ctx.globalCompositeOperation = "source-over";
    const silver = ctx.createLinearGradient(0, 0, 600, 110);
    ["#9097a7", "#fafaff", "#b5bbcc", "#eef1f7", "#979faf"].forEach(
      (color, i) => silver.addColorStop(i / 4, color),
    );
    ctx.fillStyle = silver;
    ctx.fillRect(0, 0, 600, 110);
    for (let i = 0; i < 12000; i++) {
      ctx.fillStyle = i % 2 ? "#ffffff66" : "#1f244026";
      ctx.fillRect(Math.random() * 600, Math.random() * 110, 2, 2);
    }
    ctx.fillStyle = "#474b5e";
    ctx.font = "600 25px system-ui";
    ctx.textAlign = "center";
    ctx.fillText("✦    СОТРИ МЕНЯ    ✦", 300, 64);
    ctx.globalCompositeOperation = "destination-out";
    ctx.lineWidth = 36;
    ctx.lineCap = "round";
  }, []);

  function scratch(e: PointerEvent<HTMLCanvasElement>) {
    const el = e.currentTarget;
    if (!el.hasPointerCapture(e.pointerId)) return;
    const box = el.getBoundingClientRect();
    const x = ((e.clientX - box.left) * el.width) / box.width;
    const y = ((e.clientY - box.top) * el.height) / box.height;
    const ctx = el.getContext("2d")!;
    ctx.beginPath();
    ctx.moveTo(last.current?.x ?? x, last.current?.y ?? y);
    ctx.lineTo(x, y);
    ctx.stroke();
    last.current = { x, y };
    const pixels = ctx.getImageData(0, 0, el.width, el.height).data;
    let clear = 0;
    for (let i = 3; i < pixels.length; i += 4) if (pixels[i] < 128) clear++;
    if (clear > erased.current && x >= 0 && x < el.width && y >= 0 && y < el.height) {
      dust(e.clientX, e.clientY);
    }
    erased.current = clear;
    if (clear >= el.width * el.height * 0.6) reveal();
  }
  return (
    <canvas
      ref={ref}
      width="600"
      height="110"
      tabIndex={0}
      role="button"
      aria-label="Стереть покрытие клавишей Enter или пробелом"
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          reveal();
        }
      }}
      onPointerDown={(e) => {
        if (!e.isPrimary || e.button !== 0) return;
        last.current = null;
        e.currentTarget.setPointerCapture(e.pointerId);
        scratch(e);
      }}
      onPointerMove={scratch}
    />
  );
}

function OpenCard({
  card,
  origin,
  opened,
  reveal,
  close,
}: {
  card: Card;
  origin: DOMRect;
  opened: boolean;
  reveal: () => void;
  close: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const layer = useRef<HTMLCanvasElement>(null);
  const rear = useRef<HTMLCanvasElement>(null);
  const confetti = useRef<ReturnType<typeof createParticles> | null>(null);
  const effects = useRef<ReturnType<typeof createParticles> | null>(null);
  useLayoutEffect(() => {
    effects.current = createParticles(layer.current!);
    confetti.current = createParticles(rear.current!);
    return () => {
      effects.current?.stop();
      confetti.current?.stop();
    };
  }, []);
  const [returning, setReturning] = useState(false);
  const [copy, setCopy] = useState("Скопировать код");
  useLayoutEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      if (returning) close();
      return;
    }
    const el = ref.current!;
    const dest = el.getBoundingClientRect();
    const dx = origin.left - dest.left + (origin.width - dest.width) / 2;
    const dy = origin.top - dest.top + (origin.height - dest.height) / 2;
    const animation = el.animate(
      [
        {
          transform: `translate(${dx}px,${dy}px) scale(${origin.width / dest.width})`,
        },
        { transform: "none" },
      ],
      returning
        ? {
            direction: "reverse",
            delay: 320,
            duration: 620,
            easing: "ease-in-out",
            fill: "forwards",
          }
        : { duration: 500, easing: "cubic-bezier(.22,.75,.3,1)" },
    );
    if (returning) animation.onfinish = close;
    return () => animation.cancel();
  }, [origin, returning]);
  return (
    <section
      className={returning ? "opened returning" : "opened"}
      aria-label={card.title}
    >
      <canvas ref={rear} className="particles behind" aria-hidden="true" />
      <canvas ref={layer} className="particles" aria-hidden="true" />
      <div ref={ref} className={"plastic " + card.color}>
        <div className="flip">
          <Front card={card} />
          <div className="face reverse">
            <div className="strip" aria-live="polite">
              <code aria-hidden={!opened}>{card.code}</code>
              {!opened && <Foil
                dust={(x, y) => effects.current?.emit(x, y)}
                reveal={() => {
                  const box = ref.current!.getBoundingClientRect();
                  for (const side of [-1, 1]) {
                    confetti.current?.emit(
                      box.left + box.width * (.5 + side * .38),
                      box.top + box.height * .25, card.color, side,
                    );
                  }
                  reveal();
                }}
              />}
            </div>
          </div>
        </div>
      </div>
      <div className="actions">
        {opened ? (
          <button
            aria-live="polite"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(card.code);
                setCopy("Скопировано ✓");
              } catch {
                setCopy("Выдели код вручную");
              }
            }}
          >
            {copy}
          </button>
        ) : (
          <p>Сотри серебристый слой мышкой или пальцем</p>
        )}
        <button
          className="back"
          disabled={returning}
          onClick={() => setReturning(true)}
        >
          ← К подаркам
        </button>
      </div>
    </section>
  );
}

function tilt(event: PointerEvent<HTMLButtonElement>) {
  if (event.pointerType === "touch") return;
  const target = event.currentTarget;
  const box = target.getBoundingClientRect();
  const x = (event.clientX - box.left) / box.width;
  const y = (event.clientY - box.top) / box.height;
  target.style.setProperty("--pitch", (0.5 - y) * 24 + "deg");
  target.style.setProperty("--yaw", (x - 0.5) * 22 + "deg");
  target.style.setProperty("--x", x * 100 + "%");
  target.style.setProperty("--y", y * 100 + "%");
}

function resetTilt(event: PointerEvent<HTMLButtonElement>) {
  for (const key of ["--pitch", "--yaw", "--x", "--y"])
    event.currentTarget.style.removeProperty(key);
}

export default function Gifts({ back }: { back: () => void }) {
  const [selected, select] = useState<{ card: Card; origin: DOMRect } | null>(
    null,
  );
  const [opened, mark] = useState<Card[]>([]);
  const [returned, setReturned] = useState<Card | null>(null);
  if (selected)
    return (
      <OpenCard
        {...selected}
        opened={opened.includes(selected.card)}
        reveal={() => mark([...opened, selected.card])}
        close={() => {
          setReturned(selected.card);
          select(null);
        }}
      />
    );
  return (
    <section className={returned ? "choice returned" : "choice"}>
      <h1>Подарки</h1>
      <div className="pair">
        {cards.map((card) => (
          <button
            key={card.color}
            className={
              "plastic pick " +
              card.color +
              (returned === card ? " landed" : "")
            }
            aria-label={
              card.title +
              (opened.includes(card) ? " — показать код" : " — открыть подарок")
            }
            onPointerMove={tilt}
            onPointerLeave={resetTilt}
            onPointerCancel={resetTilt}
            onClick={(e) =>
              select({ card, origin: e.currentTarget.getBoundingClientRect() })
            }
          >
            <Front card={card} />
            {opened.includes(card) && (
              <span className="claimed" aria-hidden="true">
                ✓
              </span>
            )}
          </button>
        ))}
      </div>
      <button className="back" onClick={back}>
        ← К поздравлению
      </button>
    </section>
  );
}
