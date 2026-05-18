import HomeNavbar from "./HomeNavbar";
import HomeFooter from "./HomeFooter";
import WhatsAppFloat from "./WhatsAppFloat";

export default function HomeLayout({ children }) {
  return (
    <div className="relative min-h-screen poppins text-slate-800 overflow-x-hidden home-bg">
      <HomeNavbar />
      <main>{children}</main>
      <HomeFooter />
      <WhatsAppFloat />
    </div>
  );
}
