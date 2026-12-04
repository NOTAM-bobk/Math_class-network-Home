import { Route, Routes } from "react-router-dom";
import GameDetail from "./pages/GameDetail";
import Legal from "./pages/Legal";
import Library from "./pages/Library";
import NotFound from "./pages/NotFound";

export default function App() {
  return (
    <Routes>
      <Route index element={<Library />} />
      <Route path="game/:slug" element={<GameDetail />} />
      <Route path="terms" element={<Legal kind="terms" />} />
      <Route path="privacy" element={<Legal kind="privacy" />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
