export type BlockDetail = {
  id: number;
  buildingId: number;
  name: string;
  nameZhHant?: string;
  buildingName: string;
  buildingNameZhHant?: string;
  summary: {
    activeIssues: number;
    forumPosts: number;
  };
};
