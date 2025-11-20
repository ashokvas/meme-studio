import { i } from "@instantdb/react";

export const schema = i.graph(
  {
    memes: i.entity({
      user_id: i.string(),
      image_url: i.string(),
      source_image_url: i.string(),
      text_boxes: i.string(),
      upvote_count: i.number(),
      created_at: i.number(),
    }),
    upvotes: i.entity({
      meme_id: i.string(),
      user_id: i.string(),
      created_at: i.number(),
    }),
  },
  {}
);

