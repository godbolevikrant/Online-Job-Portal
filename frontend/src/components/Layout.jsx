import { Outlet } from "react-router-dom";
import Navbar from "./Navbar.jsx";
import Footer from "./Footer.jsx";
import Chatbot from "./Chatbot.jsx";

export default function Layout() {
  return (
    <div className="d-flex flex-column min-vh-100">

      <Navbar />

      <main className="flex-grow-1">
        <Outlet />
      </main>

      <Footer />

    <Chatbot />

    </div>
  );
}