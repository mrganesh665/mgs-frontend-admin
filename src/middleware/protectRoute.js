'use client';

import { useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

let withoutAuthAccessURL = [
  "login",
  "signup",
  "reset-password",
  "verify-email",
  "verify",
  "reset",
  "forget-password"
];

const ProtectRoute = ({ children }) => {
  let router = useRouter();
  let pathname = usePathname();
    const searchParams = useSearchParams();
  //context
   const { user, loader, autoLogin } = useAuth(); // ensure your context has this function
  const varOcg = searchParams.get("token");

  let authURL = withoutAuthAccessURL.find((url) =>
    String(pathname).includes(url)
  );

  // useEffect(() => {
  //   if (loader) return;

  //   if (user) {
  //     if (authURL) {
  //       router.push("/");
  //     }
  //   } else {
  //     if (!authURL) {
  //       router.push("/login");
  //     }
  //   }
  // }, [user, loader]);

  // if (loader) return <div className="w-full h-screen"><h1 className="text-center pt-[22%]">Loading . . .</h1></div>;
  // return children;
  useEffect(() => {
    // Case 1: Auto login using token from query
    if (varOcg && !user) {
      // Example API call
      (async () => {
        try {
          const res = await fetch(`/api/auth/verify-token?token=${varOcg}`);
          const data = await res.json();
          if (data?.success && data?.user) {
            await autoLogin(data.user); // store user in context/localStorage
            router.push("/payment-success"); // redirect to success page
          } else {
            router.push("/login");
          }
        } catch (err) {
          console.error("Auto-login failed:", err);
        }
      })();
      return;
    }

    // Case 2: Normal route protection
    if (loader) return;

    if (user) {
      if (authURL && !pathname.includes("payment-success")) {
        router.push("/");
      }
    } else {
      if (!authURL) {
        router.push("/login");
      }
    }
  }, [user, loader, varOcg]);

  if (loader) return <div className="w-full h-screen"><h1 className="text-center pt-[22%]">Loading . . .</h1></div>;
  return children;
};

export default ProtectRoute;