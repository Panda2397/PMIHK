import { Reply } from "@/src/types/forum";

export function updateReplyTree(
  replies: Reply[],
  replyId: number,
  update: (reply: Reply) => Reply,
): Reply[] {
  return replies.map((reply) => {
    if (reply.id === replyId) {
      return update(reply);
    }

    return {
      ...reply,
      children: updateReplyTree(reply.children, replyId, update),
    };
  });
}
