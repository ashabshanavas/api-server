
"use client";

import { useEffect } from "react";

const ANDROID_URL =
  "https://play.google.com/store/apps/details?id=com.bigdealz.app";

const IOS_URL =
  "https://apps.apple.com/app/id6757192953";

export default function Page() {
  useEffect(() => {
    const ua = navigator.userAgent || "";

    if (/android/i.test(ua)) {
      window.location.replace(ANDROID_URL);
    } else if (/iphone|ipad|ipod/i.test(ua)) {
      window.location.replace(IOS_URL);
    } else {
      // Redirect desktop users to the app landing page
      window.location.replace(ANDROID_URL);
    }
  }, []);

  return (
    <main
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: "Arial, sans-serif",
      }}
    >
      <h2>Redirecting to Big Dealz...</h2>
    </main>
  );
}
