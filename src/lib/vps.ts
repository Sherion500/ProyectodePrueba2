import { prisma } from "./prisma";

export interface VpsConfig {
  serverUrl: string;
  projectId: string;
  apiKey: string;
  keySecret: string;
}

export async function getVpsConfig(orgId: string): Promise<VpsConfig> {
  const settings = await prisma.orgSettings.findUnique({ where: { orgId } });

  return {
    serverUrl: settings?.vpsServerUrl || process.env.MEDIA_SERVER_URL || "",
    projectId: settings?.vpsProjectId || process.env.MEDIA_PROJECT_ID || "",
    apiKey: settings?.vpsApiKey || process.env.MEDIA_API_KEY || "",
    keySecret: settings?.vpsKeySecret || process.env.MEDIA_KEY_SECRET || "",
  };
}

function vpsHeaders(config: VpsConfig): Record<string, string> {
  return {
    "x-api-key": config.apiKey,
    "x-project-id": config.projectId,
    "x-key-secret": config.keySecret,
  };
}

export async function vpsListImages(config: VpsConfig) {
  const res = await fetch(`${config.serverUrl}/list/${config.projectId}`, {
    headers: vpsHeaders(config),
  });
  if (!res.ok) throw new Error(`VPS list failed: ${res.status}`);
  return res.json();
}

export async function vpsUploadImage(config: VpsConfig, file: Blob, filename: string) {
  const formData = new FormData();
  formData.append("file", file, filename);
  const res = await fetch(`${config.serverUrl}/upload`, {
    method: "POST",
    headers: vpsHeaders(config),
    body: formData,
  });
  if (!res.ok) throw new Error(`VPS upload failed: ${res.status}`);
  return res.json();
}

export async function vpsDeleteImage(config: VpsConfig, filename: string) {
  const res = await fetch(`${config.serverUrl}/delete/${filename}`, {
    method: "DELETE",
    headers: vpsHeaders(config),
  });
  if (!res.ok) throw new Error(`VPS delete failed: ${res.status}`);
  return res.json();
}
