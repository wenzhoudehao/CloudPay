import { RouteObject } from "react-router-dom";
import Login from "./pages/Login";
import PendingApproval from "./pages/PendingApproval";
import MyRequests from "./pages/MyRequests";
import NewRequest from "./pages/NewRequest";
import AdminDashboard from "./pages/admin/Dashboard";
import AdminUsers from "./pages/admin/Users";
import WeChatConfig from "./pages/admin/WeChatConfig";
import About from "./pages/admin/About";
import NotFound from "./pages/NotFound";
import ProtectedRoute from "./components/ProtectedRoute";
import { AuthProvider } from "./contexts/AuthContext";
import { Outlet } from "react-router-dom";

// Root layout with AuthProvider
const RootLayout = () => (
  <AuthProvider>
    <Outlet />
  </AuthProvider>
);

export const routers: RouteObject[] = [
  {
    element: <RootLayout />,
    children: [
      {
        path: "/login",
        element: <Login />,
      },
      {
        path: "/pending-approval",
        element: (
          <ProtectedRoute requireActive={false}>
            <PendingApproval />
          </ProtectedRoute>
        ),
      },
      {
        path: "/",
        element: (
          <ProtectedRoute>
            <MyRequests />
          </ProtectedRoute>
        ),
      },
      {
        path: "/new-request",
        element: (
          <ProtectedRoute>
            <NewRequest />
          </ProtectedRoute>
        ),
      },
      {
        path: "/admin/dashboard",
        element: (
          <ProtectedRoute requireAdmin>
            <AdminDashboard />
          </ProtectedRoute>
        ),
      },
      {
        path: "/admin/users",
        element: (
          <ProtectedRoute requireAdmin>
            <AdminUsers />
          </ProtectedRoute>
        ),
      },
      {
        path: "/admin/wechat-config",
        element: (
          <ProtectedRoute requireAdmin>
            <WeChatConfig />
          </ProtectedRoute>
        ),
      },
      {
        path: "/admin/about",
        element: (
          <ProtectedRoute requireAdmin>
            <About />
          </ProtectedRoute>
        ),
      },
      {
        path: "*",
        element: <NotFound />,
      },
    ],
  },
];

declare global {
  interface Window {
    __routers__: typeof routers;
  }
}

window.__routers__ = routers;

declare global {
  interface Window {
    __routers__: typeof routers;
  }
}

window.__routers__ = routers;