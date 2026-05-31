export type JwtPayload = {
  userId: string;
};

export type UserPublic = {
  id: string;
  username: string;
  createdAt: Date;
};

export type BuddyWithOther = {
  id: string;
  status: 'pending' | 'accepted' | 'blocked';
  createdAt: Date;
  other: UserPublic;
  isRequester: boolean;
};
