import { HttpClient } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { Observable, map } from "rxjs";
import { environment } from "../../../environments/environment";
import { Conversation, ConversationSummary } from "../models/conversation.model";

interface ApiEnvelope<T> {
  success: boolean;
  message: string;
  data: T;
}

@Injectable({ providedIn: "root" })
export class ConversationService {
  private readonly baseUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  list(): Observable<ConversationSummary[]> {
    return this.http
      .get<ApiEnvelope<{ conversations: ConversationSummary[] }>>(`${this.baseUrl}/conversations`)
      .pipe(map((res) => res.data.conversations));
  }

  get(id: string): Observable<Conversation> {
    return this.http
      .get<ApiEnvelope<{ conversation: Conversation }>>(`${this.baseUrl}/conversations/${id}`)
      .pipe(map((res) => res.data.conversation));
  }

  delete(id: string): Observable<void> {
    return this.http
      .delete<ApiEnvelope<null>>(`${this.baseUrl}/conversations/${id}`)
      .pipe(map(() => undefined));
  }
}
