import { Injectable } from "@angular/core";
import { Observable } from "rxjs";
import { environment } from "../../../environments/environment";
import { AuthService } from "./auth.service";
import { ChatStreamEvent } from "../models/chat-stream.model";

@Injectable({ providedIn: "root" })
export class ChatService {
  private readonly baseUrl = environment.apiUrl;

  constructor(private auth: AuthService) {}

  /**
   * Sends a message and streams the assistant's reply back as it's
   * generated. Uses the raw fetch API (not HttpClient) because the browser's
   * built-in EventSource can't send a POST body or an Authorization header -
   * both of which we need here. We parse the SSE wire format ourselves.
   *
   * Returns a cold Observable: nothing happens until subscribed, and
   * unsubscribing aborts the underlying fetch (e.g. user navigates away
   * mid-reply).
   */
  streamMessage(content: string, conversationId?: string): Observable<ChatStreamEvent> {
    return new Observable<ChatStreamEvent>((subscriber) => {
      const controller = new AbortController();

      (async () => {
        try {
          const response = await fetch(`${this.baseUrl}/chat`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${this.auth.getToken()}`,
            },
            body: JSON.stringify({ content, conversationId }),
            signal: controller.signal,
          });

          if (!response.ok || !response.body) {
            const text = await response.text().catch(() => "");
            subscriber.error(new Error(text || `Request failed with status ${response.status}`));
            return;
          }

          const reader = response.body.getReader();
          const decoder = new TextDecoder();
          let buffer = "";

          for (;;) {
            const { value, done } = await reader.read();
            if (done) break;

            buffer += decoder.decode(value, { stream: true });

            // SSE events are separated by a blank line ("\n\n").
            const events = buffer.split("\n\n");
            buffer = events.pop() ?? ""; // last chunk may be incomplete - keep for next read

            for (const rawEvent of events) {
              const parsed = parseSseEvent(rawEvent);
              if (parsed) subscriber.next(parsed);
            }
          }

          subscriber.complete();
        } catch (err) {
          if ((err as { name?: string }).name === "AbortError") {
            subscriber.complete();
          } else {
            subscriber.error(err);
          }
        }
      })();

      // Teardown: called on unsubscribe OR when the Observable completes/errors.
      return () => controller.abort();
    });
  }
}

function parseSseEvent(raw: string): ChatStreamEvent | null {
  let eventName = "message";
  let dataLine = "";

  for (const line of raw.split("\n")) {
    if (line.startsWith("event:")) eventName = line.slice("event:".length).trim();
    else if (line.startsWith("data:")) dataLine += line.slice("data:".length).trim();
  }

  if (!dataLine) return null;

  try {
    const payload = JSON.parse(dataLine);
    return { type: eventName, ...payload } as ChatStreamEvent;
  } catch {
    return null;
  }
}
