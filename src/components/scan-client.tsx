"use client";

import { Scanner } from "@yudiel/react-qr-scanner";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

type ScanClientProps = {
  initialCode?: string;
};

export function ScanClient({ initialCode = "" }: ScanClientProps) {
  const [code, setCode] = useState(initialCode);
  const [cameraEnabled, setCameraEnabled] = useState(false);
  const router = useRouter();

  useEffect(() => {
    setCode(initialCode);
  }, [initialCode]);

  const normalizedCode = useMemo(() => code.trim().toUpperCase(), [code]);

  const submitCode = (value: string) => {
    if (!value) {
      return;
    }

    router.push(`/scan?code=${encodeURIComponent(value)}`);
  };

  return (
    <div className="stack-lg">
      <div className="card stack-md">
        <div className="row-spread">
          <div>
            <p className="eyebrow">3-second flow</p>
            <h2>Scan or type voucher code</h2>
          </div>
          <button
            className="button button-secondary"
            type="button"
            onClick={() => setCameraEnabled((current) => !current)}
          >
            {cameraEnabled ? "Hide camera" : "Open camera"}
          </button>
        </div>

        {cameraEnabled ? (
          <div className="scanner-shell">
            <Scanner
              onScan={(detectedCodes) => {
                const value = detectedCodes[0]?.rawValue?.trim().toUpperCase();

                if (value) {
                  submitCode(value);
                }
              }}
              formats={["qr_code"]}
              constraints={{ facingMode: "environment" }}
            />
          </div>
        ) : null}

        <form
          className="inline-form"
          onSubmit={(event) => {
            event.preventDefault();
            submitCode(normalizedCode);
          }}
        >
          <input
            name="code"
            value={code}
            onChange={(event) => setCode(event.target.value)}
            type="text"
            placeholder="VCH-ABC123"
            autoCapitalize="characters"
            autoCorrect="off"
          />
          <button className="button button-primary" type="submit">
            Validate
          </button>
        </form>
      </div>
    </div>
  );
}
