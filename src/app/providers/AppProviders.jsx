import AuthProvider from "../../features/auth/context/AuthProvider.jsx";
import { CartProvider } from "../../features/cart/context/CartContext.jsx";

export default function AppProviders({ children }) {
  return (
    <AuthProvider>
      <CartProvider>{children}</CartProvider>
    </AuthProvider>
  );
}
