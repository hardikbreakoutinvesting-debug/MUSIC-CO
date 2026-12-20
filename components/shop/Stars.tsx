/** Star rating. The numbers come from sample data in lib/products.ts. */
export default function Stars({ rating, reviews, showCount = true }: { rating: number; reviews: number; showCount?: boolean }) {
  return (
    <span className="stars" role="img" aria-label={`Rated ${rating.toFixed(1)} out of 5 from ${reviews} ratings`}>
      <span className="stars__row" aria-hidden>
        ★★★★★
        <span className="stars__fill" style={{ width: `${(rating / 5) * 100}%` }}>
          ★★★★★
        </span>
      </span>
      <span className="stars__num" aria-hidden>
        {rating.toFixed(1)}
      </span>
      {showCount && <span aria-hidden>({reviews})</span>}
    </span>
  );
}
