"use client";
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { backgrounds, defaultBackground } from "@/lib/backgrounds";
import { asset } from "@/lib/assets";
import Link from "@/components/ui/SkinLink";
const everyday = {
  choices: backgrounds,
  storageKey: "moss-background",
  initial: defaultBackground(),
};
export const Scenery = createContext(everyday);
function read(collection: typeof everyday) {
  try {
    return (
      collection.choices.find(
        (b) => b.id === localStorage.getItem(collection.storageKey),
      ) || collection.initial
    );
  } catch {
    return collection.initial;
  }
}
export function HomeHero({ children }: { children: ReactNode }) {
  const collection = useContext(Scenery);
  const [background, setBackground] = useState(collection.initial);
  useEffect(() => {
    setBackground(read(collection));
    const update = () => setBackground(read(collection));
    addEventListener("storage", update);
    addEventListener("moss-appearance", update);
    return () => {
      removeEventListener("storage", update);
      removeEventListener("moss-appearance", update);
    };
  }, [collection]);
  return (
    <section
      className="home-hero"
      style={{ backgroundImage: `url("${asset(background.src)}")` }}
      aria-label={background.name}
    >
      {children}
      <Link className="change-scene" href="/appearance">
        Change scenery
      </Link>
    </section>
  );
}
export function BackgroundPicker() {
  const collection = useContext(Scenery);
  const [selected, setSelected] = useState(collection.initial);
  const [status, setStatus] = useState("");
  useEffect(() => setSelected(read(collection)), [collection]);
  function choose(id: string) {
    const bg = collection.choices.find((b) => b.id === id)!;
    setSelected(bg);
    try {
      localStorage.setItem(collection.storageKey, id);
      dispatchEvent(new Event("moss-appearance"));
      setStatus("Your scenery is saved for this browser.");
    } catch {
      setStatus(
        "This browser could not save your choice. Please allow local storage and try again.",
      );
    }
  }
  return (
    <>
      <div className="background-grid">
        {collection.choices.map((bg) => (
          <button
            key={bg.id}
            type="button"
            className={
              "background-choice " + (selected.id === bg.id ? "selected" : "")
            }
            aria-pressed={selected.id === bg.id}
            onClick={() => choose(bg.id)}
          >
            <img src={asset(bg.src)} alt={bg.name} width={900} height={300} />
            <span>
              <strong>{bg.name}</strong>
              <small>{bg.description}</small>
            </span>
            {selected.id === bg.id && <b>Selected</b>}
          </button>
        ))}
      </div>
      <p role="status" className="appearance-status">
        {status || "Choose a scene for your home page."}
      </p>
      <Link className="button" href="/">
        Back to the neighborhood
      </Link>
    </>
  );
}
