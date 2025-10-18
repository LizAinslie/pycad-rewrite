import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { ProjectView } from "@pycad/ui";

import "./styles/index.css";
import "@pycad/ui/preflight.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ProjectView />
  </StrictMode>,
);
