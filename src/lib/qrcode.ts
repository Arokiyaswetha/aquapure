import QRCode from "qrcode";

export async function generateQRCodeDataUrl(data: string): Promise<string> {
  try {
    const qrDataUrl = await QRCode.toDataURL(data, {
      width: 150,
      margin: 2,
      color: {
        dark: "#14b8a6",
        light: "#ffffff",
      },
      errorCorrectionLevel: "M",
    });
    return qrDataUrl;
  } catch (error) {
    console.error("Error generating QR code:", error);
    throw error;
  }
}

export function getVerificationUrl(batchId: string): string {
  const baseUrl = window.location.origin;
  return `${baseUrl}/blockchain?verify=${batchId}`;
}
