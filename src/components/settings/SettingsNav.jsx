import { useState } from "react";

/*
 * SettingsNav — sticky menu on the left of the settings pages. Clicking an item scrolls
 * to its section (the section's id). children = optional card above the menu (user name...).
 */
function SettingsNav({ sections, children }) {
  const [active, setActive] = useState(sections[0].id);

  const go = (id) => {
    setActive(id);
    const section = document.getElementById(id);
    if (section) section.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <nav className="panel settings-nav" aria-label="Settings sections">
      {children}
      {sections.map((s) => (
        <button
          key={s.id}
          type="button"
          className={(active === s.id ? "active " : "") + (s.id === "delete" || s.id === "deactivate" ? "danger" : "")}
          onClick={() => go(s.id)}
        >
          {s.label}
        </button>
      ))}
    </nav>
  );
}

export default SettingsNav;
