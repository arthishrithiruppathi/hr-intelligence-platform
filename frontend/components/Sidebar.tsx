"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const menuItems = [
  { name: "Dashboard", path: "/" },
  { name: "Employee Data", path: "/employees" },
  { name: "Attrition Analysis", path: "/attrition" },
  { name: "Prediction", path: "/prediction" },
  { name: "Model Insights", path: "/model-insights" },];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <h2>HR Intelligence</h2>
        <p>Employee Analytics</p>
      </div>

      <nav>
        {menuItems.map((item) => (
          <Link
            key={item.path}
            href={item.path}
            className={
              pathname === item.path
                ? "nav-link active"
                : "nav-link"  }>
            {item.name}
          </Link>
        ))}
      </nav>
    </aside>);}
