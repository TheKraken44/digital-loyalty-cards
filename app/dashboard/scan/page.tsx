"use client";

import { useEffect, useRef, useState } from "react";

export default function Scan() {
  const video = useRef<HTMLVideoElement>(null);
  const [msg, setMsg] = useState("Point the camera at the customer's QR code.");

  useEffect(() => {
    let stream: MediaStream | null = null;
    let timer: ReturnType<typeof setTimeout>;
    let stopped = false;

    (async () => {
      const Detector = (window as any).BarcodeDetector;
      if (!Detector) {
        setMsg("This browser cannot scan here. Use your phone's camera app instead.");
        return;
      }
      try {
        const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
        if (stopped) return s.getTracks().forEach((t) => t.stop());
        stream = s;
        const el = video.current!;
        el.srcObject = s;
        await el.play();
        const detector = new Detector({ formats: ["qr_code"] });
        const tick = async () => {
          if (stopped) return;
          const codes = await detector.detect(el).catch(() => []);
          for (const c of codes) {
            // Only member pages of this site are opened; the host in the QR is ignored.
            const path = String(c.rawValue).match(/\/m\/[A-Za-z0-9-]+$/)?.[0];
            if (path) return window.location.assign(path);
            setMsg("This is not a loyalty card QR code.");
          }
          timer = setTimeout(tick, 250);
        };
        tick();
      } catch {
        setMsg("Camera blocked. Allow camera access for this site, then reload.");
      }
    })();

    return () => {
      stopped = true;
      clearTimeout(timer);
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  return (
    <div className="content-narrow">
      <div className="page-head">
        <div className="page-title">Scan</div>
      </div>
      <div className="panel">
        <video ref={video} muted playsInline style={{ width: "100%", borderRadius: 12 }} />
        <p>{msg}</p>
      </div>
    </div>
  );
}
