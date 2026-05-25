export type ReactionValue = 1 | -1 | null;

export type Reply = {
  id: number;
  parentReplyId: number | null;
  content: string;
  createdAt: string;
  likeCount: number;
  dislikeCount: number;
  myReaction: ReactionValue;
  author: {
    id: number | null;
    name: string;
  };
  children: Reply[];
};

export type ForumPostDetail = {
  id: number;
  buildingId: number;
  blockId: number;
  title: string;
  content: string;
  postType: string;
  imageUrl: string | null;
  isAnonymous: boolean;
  isPinned: boolean;
  likeCount: number;
  dislikeCount: number;
  replyCount: number;
  createdAt: string;
  updatedAt: string;
  author: {
    id: number | null;
    name: string;
  };
  building: {
    id: number;
    name: string;
  };
  block: {
    id: number;
    name: string;
  };
  replies: Reply[];
  myReaction: 1 | -1 | null;
};

export type ForumCategory = "General" | "Safety" | "Facilities" | "Update";
