export function connectLiveEvents(onEvent: (type: string) => void): () => void {
  const source = new EventSource('/api/events');
  source.addEventListener('game', (event) => {
    try {
      const data = JSON.parse((event as MessageEvent).data) as { type?: string };
      if (data.type) onEvent(data.type);
    } catch {
      // Ignore malformed events.
    }
  });
  return () => source.close();
}
