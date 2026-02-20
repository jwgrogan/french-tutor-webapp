const DRIVE_API = "https://www.googleapis.com/drive/v3";

export async function exportDocAsText(
  accessToken: string,
  fileId: string,
): Promise<string> {
  const res = await fetch(
    `${DRIVE_API}/files/${fileId}/export?mimeType=text/plain`,
    { headers: { Authorization: `Bearer ${accessToken}` } },
  );

  if (!res.ok) {
    throw new Error(`Drive export error: ${res.status} ${res.statusText}`);
  }

  return res.text();
}

export async function downloadFile(
  accessToken: string,
  fileId: string,
): Promise<ArrayBuffer> {
  const res = await fetch(
    `${DRIVE_API}/files/${fileId}?alt=media`,
    { headers: { Authorization: `Bearer ${accessToken}` } },
  );

  if (!res.ok) {
    throw new Error(`Drive download error: ${res.status} ${res.statusText}`);
  }

  return res.arrayBuffer();
}

export async function getFileMimeType(
  accessToken: string,
  fileId: string,
): Promise<string> {
  const res = await fetch(
    `${DRIVE_API}/files/${fileId}?fields=mimeType`,
    { headers: { Authorization: `Bearer ${accessToken}` } },
  );

  if (!res.ok) {
    throw new Error(`Drive metadata error: ${res.status} ${res.statusText}`);
  }

  const data = await res.json();
  return data.mimeType;
}
