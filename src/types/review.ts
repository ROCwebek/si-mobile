export type CreateReviewInput = {
  // An integer from 1 to 5
  rating: number;
  review: string;
};

export type UpdateReviewInput = Partial<CreateReviewInput>;

// A review in a movie's list of reviews. user_pk tells whether it is the
// logged-in user's own: compare it with the user_pk from the session.
export type Review = {
  user_pk: string;
  user_name: string;
  rating: number;
  review: string;
  created_at: string;
};

// The logged-in user's own review of one movie
export type MyReview = {
  movie_fk: string;
  rating: number;
  review: string;
  created_at: string;
  updated_at: string;
};

// One entry on the logged-in user's loglist
export type LoglistReview = MyReview & {
  movie: {
    title: string;
    release_year: number;
    poster_url: string | null;
  };
};
