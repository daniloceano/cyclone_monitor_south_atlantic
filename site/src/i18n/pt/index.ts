import type { en } from "../en";
import { about } from "./about";
import { analysis } from "./analysis";
import { cases } from "./cases";
import { explain } from "./explain";
import { ui } from "./ui";

/** Todos os grupos de texto do site em português, na mesma forma do inglês. */
export const pt: typeof en = { about, analysis, cases, explain, ui };
