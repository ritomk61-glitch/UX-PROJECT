import { BrowserRouter, Routes, Route } from "react-router-dom";

function NotFound() {
  return <h1>404 Page Not Found</h1>;
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}