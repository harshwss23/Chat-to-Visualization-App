import type { Response } from "express";

type Client = { id: string; res: Response };

class SSEHub {
  private clients: Client[] = [];

  addClient(id: string, res: Response) {
    this.clients.push({ id, res });
  }
  removeClient(id: string) {
    this.clients = this.clients.filter(c => c.id !== id);
  }
  broadcast(event: string, data: unknown) {
    const payload = `event: ${event}\n` + `data: ${JSON.stringify(data)}\n\n`;
    for (const c of this.clients) c.res.write(payload);
  }
}

export const hub = new SSEHub();
