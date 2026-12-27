import { useEffect, useRef, useState } from "react";
import { Modal } from "./Modal";

/**
 * In-page camera (getUserMedia). Only works in a secure context: HTTPS, or
 * http://localhost during development. When the API or the permission is not
 * available, the card keeps the file picker as the fallback.
 */
export function CameraCapture({
  onCapture,
  onClose,
}: {
  onCapture: (file: File) => void;
  onClose: () => void;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [capturing, setCapturing] = useState(false);

  useEffect(() => {
    let disposed = false;

    async function start() {
      if (!navigator.mediaDevices?.getUserMedia) {
        setError("Browser ini tidak mendukung kamera langsung.");
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: "environment",
            width: { ideal: 1280 },
            height: { ideal: 960 },
          },
          audio: false,
        });

        if (disposed) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }

        streamRef.current = stream;

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => undefined);
        }

        setReady(true);
      } catch (caught) {
        if (!disposed) setError(cameraErrorMessage(caught));
      }
    }

    void start();

    return () => {
      disposed = true;
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    };
  }, []);

  function capture() {
    const video = videoRef.current;

    if (!video || video.videoWidth === 0) {
      setError("Kamera belum siap. Coba lagi sebentar.");
      return;
    }

    setCapturing(true);

    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas
      .getContext("2d")
      ?.drawImage(video, 0, 0, canvas.width, canvas.height);

    canvas.toBlob(
      (blob) => {
        setCapturing(false);

        if (!blob) {
          setError("Gagal mengambil foto. Coba lagi.");
          return;
        }

        onCapture(
          new File([blob], `kamera-${Date.now()}.jpg`, {
            type: "image/jpeg",
          }),
        );
      },
      "image/jpeg",
      0.9,
    );
  }

  return (
    <Modal title="Ambil foto" onClose={onClose}>
      <div className="overflow-hidden rounded-lg bg-slate-900">
        {/* Muted + playsInline are required for autoplay on mobile Safari. */}
        <video
          ref={videoRef}
          muted
          playsInline
          className="h-auto max-h-[60vh] w-full object-contain"
        />
      </div>

      {error && (
        <p
          role="alert"
          className="mt-3 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700"
        >
          {error}
        </p>
      )}

      <div className="mt-4 flex justify-end gap-2">
        <button
          type="button"
          onClick={onClose}
          className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
        >
          Batal
        </button>
        <button
          type="button"
          onClick={capture}
          disabled={!ready || capturing}
          className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-40"
        >
          {capturing ? "Memproses…" : "Ambil Foto"}
        </button>
      </div>
    </Modal>
  );
}

function cameraErrorMessage(error: unknown): string {
  if (error instanceof DOMException) {
    switch (error.name) {
      case "NotAllowedError":
      case "SecurityError":
        return "Akses kamera ditolak. Izinkan kamera di browser, atau pilih foto dari galeri.";
      case "NotFoundError":
      case "OverconstrainedError":
        return "Kamera tidak ditemukan. Pilih foto dari galeri.";
      case "NotReadableError":
        return "Kamera sedang dipakai aplikasi lain. Tutup aplikasi itu atau pilih foto dari galeri.";
    }
  }

  return "Kamera tidak bisa dibuka. Pilih foto dari galeri.";
}
