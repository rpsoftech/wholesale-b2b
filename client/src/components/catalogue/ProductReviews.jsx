import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  BadgeCheck,
  Loader2,
  Lock,
  MessageSquareQuote,
  PencilLine,
  Star,
} from "lucide-react";
import { reviewsApi } from "../../api/reviews";
import { useRetailerAuth } from "../../context/RetailerAuthContext";

/**
 * Reviews & ratings block for the PDP.
 *  - Everyone sees approved reviews + the rating summary.
 *  - Logged-in retailers who have enquired about this piece can write one
 *    (admin-moderated, so it appears only after approval).
 * Every value is live from the API — nothing is invented.
 */
export default function ProductReviews({ product }) {
  const slug = product.slug || product.sku;
  const { retailer, loading: authLoading } = useRetailerAuth();

  const [summary, setSummary] = useState({ average: 0, count: 0, distribution: {} });
  const [reviews, setReviews] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [sort, setSort] = useState("recent");

  const [elig, setElig] = useState(null); // { eligible, reason, myReview }
  const [eligLoading, setEligLoading] = useState(false);

  // Load (and append on "load more") the approved reviews.
  const loadReviews = useCallback(
    async (nextPage, nextSort) => {
      setLoading(true);
      try {
        const res = await reviewsApi.list(slug, { page: nextPage, limit: 5, sort: nextSort });
        setSummary(res.summary);
        setTotalPages(res.totalPages);
        setPage(res.page);
        setReviews((prev) => (nextPage === 1 ? res.data : [...prev, ...res.data]));
      } catch {
        if (nextPage === 1) {
          setReviews([]);
          setSummary({ average: 0, count: 0, distribution: {} });
        }
      } finally {
        setLoading(false);
      }
    },
    [slug]
  );

  useEffect(() => {
    loadReviews(1, sort);
  }, [loadReviews, sort]);

  // Check whether this retailer may review (only when logged in).
  const refreshEligibility = useCallback(() => {
    if (!retailer) {
      setElig(null);
      return;
    }
    setEligLoading(true);
    reviewsApi
      .eligibility(slug)
      .then(setElig)
      .catch(() => setElig(null))
      .finally(() => setEligLoading(false));
  }, [retailer, slug]);

  useEffect(() => {
    refreshEligibility();
  }, [refreshEligibility]);

  function handleSubmitted() {
    refreshEligibility();
    // A brand-new review is PENDING, so it won't show publicly yet — just
    // refresh the summary/list in case an earlier one flipped state.
    loadReviews(1, sort);
  }

  return (
    <section className="relative bg-ivory py-12 sm:py-20">
      <div className="relative mx-auto w-full max-w-[1500px] px-4 sm:px-8 lg:px-12 2xl:px-16">
        <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.28em] text-gold font-semibold">
          <MessageSquareQuote className="h-3.5 w-3.5" />
          Trade verified
        </div>
        <h2 className="mt-2 marcellus text-[26px] sm:text-[38px] lg:text-[44px] text-ink leading-[1.05]">
          Reviews &amp; <span className="italic text-gold">ratings.</span>
        </h2>
        <p className="mt-2 max-w-2xl text-[13px] sm:text-[14px] text-muted-ink leading-relaxed">
          Honest feedback from verified retailers who have enquired about this piece.
          Every review is checked by our team before it appears here.
        </p>

        <div className="mt-8 grid lg:grid-cols-12 gap-6 lg:gap-10">
          {/* Summary + write */}
          <div className="lg:col-span-4 space-y-5">
            <RatingSummary summary={summary} />
            <WritePanel
              product={product}
              retailer={retailer}
              authLoading={authLoading}
              elig={elig}
              eligLoading={eligLoading}
              onSubmitted={handleSubmitted}
            />
          </div>

          {/* Review list */}
          <div className="lg:col-span-8">
            <ReviewList
              reviews={reviews}
              loading={loading}
              sort={sort}
              setSort={setSort}
              count={summary.count}
              canLoadMore={page < totalPages}
              onLoadMore={() => loadReviews(page + 1, sort)}
            />
          </div>
        </div>
      </div>
    </section>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Stars
// ─────────────────────────────────────────────────────────────────────────────

function Stars({ value = 0, size = "h-4 w-4" }) {
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`${value} out of 5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          className={`${size} ${i <= Math.round(value) ? "fill-gold text-gold" : "fill-transparent text-line"}`}
        />
      ))}
    </span>
  );
}

function RatingSummary({ summary }) {
  const { average, count, distribution = {} } = summary;
  return (
    <div className="rounded-xl bg-white ring-1 ring-line p-5 shadow-[0_18px_40px_-22px_rgba(27,22,17,0.2)]">
      <div className="flex items-end gap-4">
        <div className="marcellus text-[40px] leading-none text-ink sm:text-[52px]">
          {count > 0 ? average.toFixed(1) : "—"}
        </div>
        <div className="pb-1">
          <Stars value={average} />
          <div className="mt-1 text-[12px] text-muted-ink">
            {count > 0
              ? `Based on ${count} review${count === 1 ? "" : "s"}`
              : "No reviews yet"}
          </div>
        </div>
      </div>

      {count > 0 && (
        <div className="mt-4 space-y-1.5">
          {[5, 4, 3, 2, 1].map((star) => {
            const c = distribution[star] || 0;
            const pct = count > 0 ? (c / count) * 100 : 0;
            return (
              <div key={star} className="flex items-center gap-2 text-[11px]">
                <span className="w-7 shrink-0 text-muted-ink tabular-nums">{star}★</span>
                <span className="relative h-1.5 flex-1 overflow-hidden rounded-full bg-champagne">
                  <span
                    className="absolute inset-y-0 left-0 rounded-full bg-gold"
                    style={{ width: `${pct}%` }}
                  />
                </span>
                <span className="w-6 shrink-0 text-right text-muted-ink tabular-nums">{c}</span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Write panel — state depends on who's looking
// ─────────────────────────────────────────────────────────────────────────────

function WritePanel({ product, retailer, authLoading, elig, eligLoading, onSubmitted }) {
  const [open, setOpen] = useState(false);

  if (authLoading) {
    return (
      <div className="rounded-xl bg-white ring-1 ring-line p-5 flex items-center justify-center text-muted-ink">
        <Loader2 className="h-4 w-4 animate-spin" />
      </div>
    );
  }

  // Guest — invite to log in.
  if (!retailer) {
    return (
      <Hint
        icon={Lock}
        text="Log in as an approved retailer to share your review of this piece."
        cta={{ to: "/login", label: "Retailer login" }}
      />
    );
  }

  if (eligLoading || !elig) {
    return (
      <div className="rounded-xl bg-white ring-1 ring-line p-5 flex items-center justify-center text-muted-ink">
        <Loader2 className="h-4 w-4 animate-spin" />
      </div>
    );
  }

  // Already reviewed — show their review + moderation status.
  if (elig.reason === "ALREADY_REVIEWED" && elig.myReview) {
    return <MyReviewCard review={elig.myReview} />;
  }

  if (elig.reason === "NOT_APPROVED") {
    return (
      <Hint
        icon={Lock}
        text="Writing a review unlocks once your KYC is approved."
        cta={{ to: "/kyc-status", label: "Check KYC status" }}
      />
    );
  }

  if (elig.reason === "NOT_PURCHASED") {
    return (
      <Hint
        icon={MessageSquareQuote}
        text="You can review this piece after you've enquired about it. Add it to an enquiry first."
      />
    );
  }

  // Eligible.
  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="group inline-flex w-full items-center justify-center gap-2 rounded-xl bg-ink px-4 py-3.5 text-[12px] font-semibold uppercase tracking-[0.18em] text-gold-bright ring-1 ring-gold-bright/25 hover:bg-ink/90 active:scale-[0.99] transition"
      >
        <PencilLine className="h-4 w-4" />
        Write a review
      </button>
    );
  }

  return (
    <ReviewForm
      product={product}
      onCancel={() => setOpen(false)}
      onSubmitted={() => {
        setOpen(false);
        onSubmitted();
      }}
    />
  );
}

function Hint({ icon: Icon, text, cta }) {
  return (
    <div className="rounded-xl border border-dashed border-line bg-white/60 p-4 text-[12.5px] text-muted-ink">
      <div className="flex items-start gap-3">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-line bg-white text-gold">
          <Icon className="h-3.5 w-3.5" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="leading-relaxed">{text}</p>
          {cta && (
            <Link
              to={cta.to}
              className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-gold hover:text-ink transition"
            >
              {cta.label} →
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

function statusMeta(status) {
  // Reviews are live as soon as they're posted; only a review the team has
  // hidden (REJECTED) is taken off the page.
  return {
    PENDING: { label: "Live", cls: "bg-emerald-50 text-emerald-700 ring-emerald-200" },
    APPROVED: { label: "Live", cls: "bg-emerald-50 text-emerald-700 ring-emerald-200" },
    REJECTED: { label: "Hidden", cls: "bg-rose-50 text-rose-700 ring-rose-200" },
  }[status] || { label: status, cls: "bg-ivory text-muted-ink ring-line" };
}

function MyReviewCard({ review }) {
  const meta = statusMeta(review.status);
  return (
    <div className="rounded-xl bg-white ring-1 ring-line p-5">
      <div className="flex items-center justify-between gap-3">
        <div className="text-[10px] uppercase tracking-[0.24em] text-gold font-semibold">
          Your review
        </div>
        <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] ring-1 ${meta.cls}`}>
          {meta.label}
        </span>
      </div>
      <div className="mt-2">
        <Stars value={review.rating} />
      </div>
      {review.title && <div className="mt-2 marcellus text-[16px] text-ink">{review.title}</div>}
      <p className="mt-1 text-[13px] text-muted-ink leading-relaxed whitespace-pre-line">
        {review.comment}
      </p>
      {review.status === "REJECTED" ? (
        <p className="mt-3 text-[11.5px] text-rose-700">
          This review isn&rsquo;t shown on the site.
          {review.rejectionReason ? ` Reason: ${review.rejectionReason}` : ""}
        </p>
      ) : (
        <p className="mt-3 text-[11.5px] text-muted-ink">
          Thanks! Your review is live on this page.
        </p>
      )}
    </div>
  );
}

function ReviewForm({ product, onCancel, onSubmitted }) {
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [title, setTitle] = useState("");
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const commentOk = comment.trim().length >= 10;
  const canSubmit = rating >= 1 && commentOk && !submitting;

  async function submit(e) {
    e.preventDefault();
    if (!canSubmit) return;
    setSubmitting(true);
    setError("");
    try {
      await reviewsApi.create({
        productId: product.id,
        rating,
        title: title.trim() || undefined,
        comment: comment.trim(),
      });
      onSubmitted();
    } catch (err) {
      setError(err?.message || "Could not submit your review. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <motion.form
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      onSubmit={submit}
      className="rounded-xl bg-white ring-1 ring-line p-5 shadow-[0_18px_40px_-22px_rgba(27,22,17,0.2)]"
    >
      <div className="text-[10px] uppercase tracking-[0.24em] text-gold font-semibold">
        Write your review
      </div>

      {/* Star picker */}
      <div className="mt-3">
        <div className="flex items-center gap-1" onMouseLeave={() => setHover(0)}>
          {[1, 2, 3, 4, 5].map((i) => (
            <button
              key={i}
              type="button"
              aria-label={`${i} star${i === 1 ? "" : "s"}`}
              onMouseEnter={() => setHover(i)}
              onClick={() => setRating(i)}
              className="p-0.5"
            >
              <Star
                className={`h-7 w-7 transition ${
                  i <= (hover || rating) ? "fill-gold text-gold" : "fill-transparent text-line"
                }`}
              />
            </button>
          ))}
        </div>
      </div>

      <input
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        maxLength={120}
        placeholder="Add a headline (optional)"
        className="mt-3 w-full rounded-lg border border-line bg-ivory/60 px-3 py-2.5 text-[13px] text-ink placeholder:text-muted-ink/70 focus:border-gold focus:outline-none focus:ring-1 focus:ring-gold"
      />

      <textarea
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        maxLength={2000}
        rows={4}
        placeholder="What did you think of this piece? (min 10 characters)"
        className="mt-2 w-full resize-y rounded-lg border border-line bg-ivory/60 px-3 py-2.5 text-[13px] text-ink placeholder:text-muted-ink/70 focus:border-gold focus:outline-none focus:ring-1 focus:ring-gold"
      />
      <div className="mt-1 text-right text-[10.5px] text-muted-ink">{comment.length}/2000</div>

      {error && <p className="mt-1 text-[12px] text-rose-700">{error}</p>}

      <div className="mt-3 flex items-center gap-2">
        <button
          type="submit"
          disabled={!canSubmit}
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-ink px-4 py-2.5 text-[11.5px] font-semibold uppercase tracking-[0.18em] text-gold-bright ring-1 ring-gold-bright/25 transition enabled:hover:bg-ink/90 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Submit review"}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="rounded-full bg-white px-4 py-2.5 text-[11.5px] font-semibold uppercase tracking-[0.18em] text-muted-ink ring-1 ring-line hover:text-ink transition"
        >
          Cancel
        </button>
      </div>
      <p className="mt-2 text-[11px] text-muted-ink leading-relaxed">
        Reviews are moderated before publishing. Please keep it about the product.
      </p>
    </motion.form>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// List
// ─────────────────────────────────────────────────────────────────────────────

const SORTS = [
  { id: "recent", label: "Most recent" },
  { id: "highest", label: "Highest rated" },
  { id: "lowest", label: "Lowest rated" },
];

function ReviewList({ reviews, loading, sort, setSort, count, canLoadMore, onLoadMore }) {
  const showSort = count > 1;

  if (loading && reviews.length === 0) {
    return (
      <div className="flex items-center justify-center rounded-xl bg-white ring-1 ring-line py-20 text-muted-ink">
        <Loader2 className="h-5 w-5 animate-spin" />
      </div>
    );
  }

  if (reviews.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-line bg-white/60 py-16 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-champagne ring-1 ring-line text-gold">
          <MessageSquareQuote className="h-5 w-5" />
        </div>
        <p className="mt-3 marcellus text-[18px] text-ink">No reviews yet</p>
        <p className="mt-1 text-[13px] text-muted-ink">
          Be the first verified retailer to review this piece.
        </p>
      </div>
    );
  }

  return (
    <div>
      {showSort && (
        <div className="mb-4 flex items-center justify-end gap-1.5">
          {SORTS.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setSort(s.id)}
              className={`rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] ring-1 transition ${
                sort === s.id
                  ? "bg-ink text-gold-bright ring-ink"
                  : "bg-white text-muted-ink ring-line hover:text-ink hover:ring-gold/50"
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      )}

      <ul className="space-y-3">
        {reviews.map((r) => (
          <ReviewCard key={r.id} review={r} />
        ))}
      </ul>

      {canLoadMore && (
        <div className="mt-5 text-center">
          <button
            type="button"
            onClick={onLoadMore}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-[11.5px] font-semibold uppercase tracking-[0.18em] text-ink ring-1 ring-line hover:ring-gold hover:text-gold transition disabled:opacity-50"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Load more reviews"}
          </button>
        </div>
      )}
    </div>
  );
}

function ReviewCard({ review }) {
  const date = useMemo(
    () =>
      review.createdAt
        ? new Date(review.createdAt).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric",
          })
        : null,
    [review.createdAt]
  );

  return (
    <li className="rounded-xl bg-white ring-1 ring-line p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="marcellus text-[15px] text-ink truncate">{review.authorName}</span>
            {review.verified && (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[9.5px] font-semibold uppercase tracking-[0.12em] text-emerald-700 ring-1 ring-emerald-200">
                <BadgeCheck className="h-3 w-3" />
                Verified
              </span>
            )}
          </div>
          <div className="mt-1 flex items-center gap-2">
            <Stars value={review.rating} size="h-3.5 w-3.5" />
            {date && <span className="text-[11px] text-muted-ink">{date}</span>}
          </div>
        </div>
      </div>

      {review.title && (
        <div className="mt-3 marcellus text-[16px] sm:text-[17px] text-ink leading-snug">
          {review.title}
        </div>
      )}
      <p className="mt-1.5 text-[13px] sm:text-[13.5px] text-muted-ink leading-relaxed whitespace-pre-line">
        {review.comment}
      </p>
    </li>
  );
}
