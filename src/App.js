import { BrowserRouter, Routes, Route } from "react-router-dom";
import { useMediaQuery } from "react-responsive";
import { Domains } from "./pages/Domains";
import { Todos } from "./pages/Todos";
import { Reading } from "./pages/Reading";

// Only these interactive tools need client-side React. The publishing pages
// are rendered to complete HTML in scripts/build.jsx.
export const App = () => {
  const isMobile = useMediaQuery({ query: "(max-width: 760px)" });
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/todos" element={<Todos isMobile={isMobile} />} />
        <Route path="/reading" element={<Reading isMobile={isMobile} />} />
        <Route path="/domains" element={<Domains />} />
      </Routes>
    </BrowserRouter>
  );
};
