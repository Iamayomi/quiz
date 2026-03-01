import {
  ConnectedSocket,
  MessageBody,
  OnGatewayConnection,
  OnGatewayDisconnect,
  OnGatewayInit,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from "@nestjs/websockets";
import type { Server, Socket } from "socket.io";
import { ConfigService } from "@nestjs/config";
import { StructuredLogger, Role } from "@/common";
import { EnvironmentConfig } from "@/config";
import { JwtValidationService } from "@/infrastructure/auth";
import {
  RealtimeEvent,
  RealtimeRoom,
  RealtimeSubscriberMessage,
} from "./realtime.events";
import type { ForumThreadProps } from "@/domain/forum-threads";
import type { ForumPostProps } from "@/domain/forum-post";
import type { ForumCommentProps } from "@/domain/forum-comments";
import type {
  ForumCommentReactionProps,
  ForumPostReactionProps,
} from "@/domain/forum-reactions";
import type { ForumBookmarkResponse } from "@/domain/forum-bookmark";
import type { ForumReportResponse } from "@/domain/forum-reports";
import {
  JoinCategoryPayload,
  JoinPostPayload,
  JoinThreadPayload,
  ThreadViewedPayload,
  TypingPayload,
} from "./realtime.interface";

@WebSocketGateway({
  namespace: "/forum",
  transports: ["websocket"],
  cors: {
    origin: true,
    credentials: true,
  },
})
export class RealtimeGateway
  implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect
{
  private readonly logger = new StructuredLogger(RealtimeGateway.name);

  @WebSocketServer()
  private server?: Server;

  constructor(
    private readonly jwtValidationService: JwtValidationService,
    private readonly configService: ConfigService<EnvironmentConfig>
  ) {}

  afterInit(server: Server): void {
    this.server = server;
    this.configureCors();
  }

  async handleConnection(client: Socket): Promise<void> {
    const token = this.extractToken(client);
    if (token) {
      try {
        const payload = await this.jwtValidationService.validateToken(token);
        client.data.user_id = payload.sub;
        client.data.roles = payload.roles ?? [];
        client.join(RealtimeRoom.USER(payload.sub));
        if (this.isAdminRole(payload.roles ?? [])) {
          client.join(RealtimeRoom.ADMIN);
        }
      } catch (error) {
        this.logger.warn("Forum socket authentication failed", {
          socket_id: client.id,
          error: error instanceof Error ? error.message : "Unknown error",
        });
        client.disconnect(true);
        return;
      }
    }

    this.logger.info("Forum socket connected", {
      socket_id: client.id,
      user_id: client.data.user_id ?? null,
    });
  }

  handleDisconnect(client: Socket): void {
    this.logger.info("Forum socket disconnected", {
      socket_id: client.id,
      user_id: client.data.user_id ?? null,
    });
  }

  @SubscribeMessage(RealtimeSubscriberMessage.JOIN_THREADS)
  handleJoinThreads(@ConnectedSocket() client: Socket) {
    client.join(RealtimeRoom.THREADS);
    return { joined: RealtimeRoom.THREADS };
  }

  @SubscribeMessage(RealtimeSubscriberMessage.LEAVE_THREADS)
  handleLeaveThreads(@ConnectedSocket() client: Socket) {
    client.leave(RealtimeRoom.THREADS);
    return { left: RealtimeRoom.THREADS };
  }

  @SubscribeMessage(RealtimeSubscriberMessage.JOIN_CATEGORY)
  handleJoinCategory(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: JoinCategoryPayload
  ) {
    if (!payload?.category_id) {
      return { error: "category_id_required" };
    }
    const room = RealtimeRoom.CATEGORY(payload.category_id);
    client.join(room);
    return { joined: room };
  }

  @SubscribeMessage(RealtimeSubscriberMessage.LEAVE_CATEGORY)
  handleLeaveCategory(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: JoinCategoryPayload
  ) {
    if (!payload?.category_id) {
      return { error: "category_id_required" };
    }
    const room = RealtimeRoom.CATEGORY(payload.category_id);
    client.leave(room);
    return { left: room };
  }

  @SubscribeMessage(RealtimeSubscriberMessage.JOIN_THREAD)
  handleJoinThread(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: JoinThreadPayload
  ) {
    if (!payload?.thread_id) {
      return { error: "thread_id_required" };
    }
    const room = RealtimeRoom.THREAD(payload.thread_id);
    client.join(room);
    this.emitPresence(payload.thread_id, client, "online");
    return { joined: room };
  }

  @SubscribeMessage(RealtimeSubscriberMessage.LEAVE_THREAD)
  handleLeaveThread(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: JoinThreadPayload
  ) {
    if (!payload?.thread_id) {
      return { error: "thread_id_required" };
    }
    const room = RealtimeRoom.THREAD(payload.thread_id);
    client.leave(room);
    this.emitPresence(payload.thread_id, client, "offline");
    return { left: room };
  }

  @SubscribeMessage(RealtimeSubscriberMessage.JOIN_POST)
  handleJoinPost(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: JoinPostPayload
  ) {
    if (!payload?.post_id) {
      return { error: "post_id_required" };
    }
    const room = RealtimeRoom.POST(payload.post_id);
    client.join(room);
    return { joined: room };
  }

  @SubscribeMessage(RealtimeSubscriberMessage.LEAVE_POST)
  handleLeavePost(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: JoinPostPayload
  ) {
    if (!payload?.post_id) {
      return { error: "post_id_required" };
    }
    const room = RealtimeRoom.POST(payload.post_id);
    client.leave(room);
    return { left: room };
  }

  @SubscribeMessage(RealtimeSubscriberMessage.TYPING)
  handleTyping(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: TypingPayload
  ) {
    if (!payload?.thread_id) {
      return { error: "thread_id_required" };
    }

    const userId = client.data.user_id ?? payload.user_id;
    if (!userId) {
      return { error: "user_id_required" };
    }

    const room = RealtimeRoom.THREAD(payload.thread_id);
    client.to(room).emit(RealtimeEvent.TYPING, {
      thread_id: payload.thread_id,
      user_id: userId,
      is_typing: !!payload.is_typing,
    });

    return { ok: true };
  }

  emitThreadCreated(thread: ForumThreadProps): void {
    if (!thread?.id) return;
    this.emitToRoom(RealtimeRoom.THREADS, RealtimeEvent.THREAD_CREATED, {
      thread,
    });
    if (thread.category_id) {
      this.emitToRoom(
        RealtimeRoom.CATEGORY(thread.category_id),
        RealtimeEvent.THREAD_CREATED,
        { thread }
      );
    }
  }

  emitThreadViewed(payload: ThreadViewedPayload): void {
    if (!payload?.thread_id) return;
    this.emitToRoom(
      RealtimeRoom.THREAD(payload.thread_id),
      RealtimeEvent.THREAD_VIEWED,
      payload
    );
  }

  emitPostCreated(post: ForumPostProps): void {
    if (!post?.id) return;
    this.emitToRoom(
      RealtimeRoom.THREAD(post.thread_id),
      RealtimeEvent.POST_CREATED,
      { post }
    );
    this.emitToRoom(RealtimeRoom.POST(post.id), RealtimeEvent.POST_CREATED, {
      post,
    });
  }

  emitCommentCreated(comment: ForumCommentProps, threadId?: string): void {
    if (!comment?.id) return;
    this.emitToRoom(
      RealtimeRoom.POST(comment.post_id),
      RealtimeEvent.COMMENT_CREATED,
      { comment, thread_id: threadId ?? null }
    );
    if (threadId) {
      this.emitToRoom(
        RealtimeRoom.THREAD(threadId),
        RealtimeEvent.COMMENT_CREATED,
        { comment, thread_id: threadId }
      );
    }
  }

  emitPostReactionUpdated(
    reaction: ForumPostReactionProps,
    threadId?: string
  ): void {
    if (!reaction?.id) return;
    this.emitToRoom(
      RealtimeRoom.POST(reaction.post_id),
      RealtimeEvent.POST_REACTION_UPDATED,
      { reaction, thread_id: threadId ?? null }
    );
    if (threadId) {
      this.emitToRoom(
        RealtimeRoom.THREAD(threadId),
        RealtimeEvent.POST_REACTION_UPDATED,
        { reaction, thread_id: threadId }
      );
    }
  }

  emitPostReactionRemoved(
    reaction: ForumPostReactionProps,
    threadId?: string
  ): void {
    if (!reaction?.id) return;
    this.emitToRoom(
      RealtimeRoom.POST(reaction.post_id),
      RealtimeEvent.POST_REACTION_REMOVED,
      { reaction, thread_id: threadId ?? null }
    );
    if (threadId) {
      this.emitToRoom(
        RealtimeRoom.THREAD(threadId),
        RealtimeEvent.POST_REACTION_REMOVED,
        { reaction, thread_id: threadId }
      );
    }
  }

  emitCommentReactionUpdated(
    reaction: ForumCommentReactionProps,
    postId?: string
  ): void {
    if (!reaction?.id || !postId) return;
    this.emitToRoom(
      RealtimeRoom.POST(postId),
      RealtimeEvent.COMMENT_REACTION_UPDATED,
      { reaction, post_id: postId }
    );
  }

  emitCommentReactionRemoved(
    reaction: ForumCommentReactionProps,
    postId?: string
  ): void {
    if (!reaction?.id || !postId) return;
    this.emitToRoom(
      RealtimeRoom.POST(postId),
      RealtimeEvent.COMMENT_REACTION_REMOVED,
      { reaction, post_id: postId }
    );
  }

  emitBookmarkCreated(bookmark: ForumBookmarkResponse): void {
    if (!bookmark?.id) return;
    this.emitToRoom(
      RealtimeRoom.USER(bookmark.userId),
      RealtimeEvent.BOOKMARK_CREATED,
      { bookmark }
    );
  }

  emitBookmarkRemoved(bookmark: ForumBookmarkResponse): void {
    if (!bookmark?.id) return;
    this.emitToRoom(
      RealtimeRoom.USER(bookmark.userId),
      RealtimeEvent.BOOKMARK_REMOVED,
      { bookmark }
    );
  }

  emitReportCreated(report: ForumReportResponse): void {
    if (!report?.id) return;
    this.emitToRoom(RealtimeRoom.ADMIN, RealtimeEvent.REPORT_CREATED, {
      report,
    });
  }

  emitReportResolved(report: ForumReportResponse): void {
    if (!report?.id) return;
    this.emitToRoom(RealtimeRoom.ADMIN, RealtimeEvent.REPORT_RESOLVED, {
      report,
    });
  }

  private emitPresence(
    threadId: string,
    client: Socket,
    status: "online" | "offline"
  ): void {
    const userId = client.data.user_id;
    if (!userId) return;
    client.to(RealtimeRoom.THREAD(threadId)).emit(RealtimeEvent.PRESENCE, {
      thread_id: threadId,
      user_id: userId,
      status,
    });
  }

  private emitToRoom(
    room: string,
    event: string,
    payload: Record<string, any>
  ): void {
    if (!this.server) {
      this.logger.debug("Forum realtime server not ready", { event, room });
      return;
    }
    try {
      this.server.to(room).emit(event, payload);
    } catch (error) {
      this.logger.error(
        "Forum realtime emit failed",
        error instanceof Error ? error : new Error("Unknown error"),
        { event, room }
      );
    }
  }

  private extractToken(client: Socket): string | undefined {
    const authToken =
      typeof client.handshake.auth?.token === "string"
        ? client.handshake.auth.token
        : undefined;
    const headerToken =
      typeof client.handshake.headers.authorization === "string"
        ? client.handshake.headers.authorization
        : undefined;
    const queryToken =
      typeof client.handshake.query?.token === "string"
        ? client.handshake.query.token
        : undefined;

    return authToken || headerToken || queryToken;
  }

  private isAdminRole(roles: string[]): boolean {
    return roles.some(role =>
      [
        Role.ADMIN,
        Role.SYSTEM_ADMIN,
        Role.ADMIN_PORTAL_ADMIN,
        Role.ADMIN_PORTAL_SUPPORT,
      ].includes(role as Role)
    );
  }

  private configureCors(): void {
    const securityConfig = this.configService.get("security.middleware", {
      infer: true,
    });
    if (!securityConfig?.cors_origin || !this.server) return;

    const origin = securityConfig.cors_origin.includes("*")
      ? true
      : securityConfig.cors_origin;

    if (this.server.engine?.opts) {
      this.server.engine.opts.cors = {
        origin,
        credentials: true,
      };
    }
  }
}
