import "../globals.css";
import "@mdxeditor/editor/style.css";
import "./mdx-editor.css";
import { AdminProvider } from "@/components/admin/AdminProvider";

export const metadata = { title: "Admin Panel" };

export default function AdminLayout({ children }) {
  return (
    <body>
      <AdminProvider>{children}</AdminProvider>
    </body>
  );
}
