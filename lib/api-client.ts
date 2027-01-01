// Devuelve el JSON de la respuesta o lanza un Error con el mensaje del servidor.
export async function sendJson<T = unknown>(method: string, url: string, body?: unknown): Promise<T> {
  const response = await fetch(url, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  }).catch(() => {
    throw new Error('No hay conexión. Revisá internet y probá de nuevo.');
  });
  return readResponse<T>(response);
}

export async function readResponse<T>(response: Response): Promise<T> {
  const data = response.status === 204 ? null : await response.json().catch(() => null);
  if (!response.ok) throw new Error(data?.error ?? 'Algo salió mal. Probá de nuevo.');
  return data;
}
