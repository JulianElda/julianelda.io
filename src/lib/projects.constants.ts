import type { Project } from "./projects.types";

// Newest first, by when each project was started.
export const PROJECTS: Project[] = [
  {
    description:
      "Draw one card from the Rider-Waite-Smith Major Arcana to reveal three keywords and a question.",
    href: "https://atopos.julianelda.io/",
    linkLabel: "atopos.julianelda.io ↗",
    name: "atopos",
    notes: ["journaling", "self-reflection"],
    wide: true,
  },
  {
    description:
      "Key/value secrets in a single age-encrypted file, built for an agent to call rather than a human.",
    href: "https://github.com/JulianElda/kleidos",
    linkLabel: "on GitHub ↗",
    name: "kleidos",
    notes: [
      "secrets don’t leak into the transcript",
      "commands are separate verbs so they can be gated individually",
    ],
    wide: true,
  },
  {
    description:
      "A PostToolUse hook for Claude Code (or GitHub Copilot) that lints and formats a single edited file without touching git.",
    href: "https://github.com/JulianElda/arche/tree/master/packages/typos",
    linkLabel: "on GitHub ↗",
    name: "typos",
    notes: [
      "reuses the repo’s existing .nano-staged.json config",
      "safe under concurrent agent calls",
      "returns failures as blocking feedback, so the agent sees the error and self-corrects",
    ],
    wide: true,
  },
  {
    description: "My homepage you’re looking at now.",
    href: "https://github.com/JulianElda/julianelda.io",
    linkLabel: "on GitHub ↗",
    name: "julianelda.io",
    notes: [],
  },
  {
    description: "Shows the weather at your current location.",
    href: "https://kairos.julianelda.io/",
    linkLabel: "kairos.julianelda.io ↗",
    name: "kairos",
    notes: [],
  },
  {
    description: "A theorycrafting tool for Final Fantasy XIV’s Black Mage.",
    href: "https://f4.julianelda.io/",
    linkLabel: "f4.julianelda.io ↗",
    name: "f4",
    notes: ["compare a rotation against the standard one", "for patch 6.x"],
  },
  {
    description: "Tools and converters.",
    href: "https://meter.julianelda.io/",
    linkLabel: "meter.julianelda.io ↗",
    name: "meter",
    notes: [
      "units: time, weight, volume",
      "generators: passwords, GUIDs, lorem ipsum",
    ],
  },
];
