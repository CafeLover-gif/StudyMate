"use client";

// Menu: thanh bên trên máy tính, thanh dưới cùng trên điện thoại.
import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV_ITEMS } from "@/lib/nav";

export default function AppNav() {
  const pathname = usePathname();
  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(href + "/");

  return (
    <>
      <nav className="hidden w-56 shrink-0 border-r border-gray-200 p-4 md:block">
        <p className="mb-6 px-2 text-lg font-bold">StudyMate</p>
        <ul className="space-y-1">
          {NAV_ITEMS.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                className={`flex items-center gap-2 rounded-md px-2 py-2 text-sm ${
                  isActive(item.href)
                    ? "bg-blue-50 font-medium text-blue-700"
                    : "text-gray-700 hover:bg-gray-100"
                }`}
              >
                <span>{item.icon}</span>
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <nav className="fixed inset-x-0 bottom-0 z-10 border-t border-gray-200 bg-white md:hidden">
        <ul className="flex justify-around">
          {NAV_ITEMS.filter((i) => i.mobile).map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                className={`flex flex-col items-center px-2 py-2 text-xs ${
                  isActive(item.href) ? "text-blue-700" : "text-gray-500"
                }`}
              >
                <span className="text-lg">{item.icon}</span>
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </>
  );
}
