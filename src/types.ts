export type PushEvent = {
  ref: string;
  repository: {
    full_name: string;
  };
  pusher: {
    name: string;
  };
  head_commit: {
    message: string;
    url: string;
  } | null;
};
