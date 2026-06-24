const mongoose = require("mongoose");

const blogSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Blog title is required"],
      trim: true,
      minlength: [5, "Title must be at least 5 characters"],
      maxlength: [200, "Title cannot exceed 200 characters"],
    },
    slug: {
      type: String,
      unique: true,
      lowercase: true,
      trim: true,
    },
    content: {
      type: String,
      required: [true, "Blog content is required"],
      minlength: [50, "Content must be at least 50 characters"],
    },
    excerpt: {
      type: String,
      maxlength: [500, "Excerpt cannot exceed 500 characters"],
    },
    coverImage: {
      type: String,
      default: "",
    },
    tags: {
      type: [String],
      default: [],
      validate: {
        validator: (arr) => arr.length <= 10,
        message: "A blog can have at most 10 tags",
      },
    },
    category: {
      type: String,
      trim: true,
      default: "General",
    },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Author is required"],
    },
    status: {
      type: String,
      enum: ["draft", "published"],
      default: "draft",
    },
    views: {
      type: Number,
      default: 0,
      min: 0,
    },
    likesCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    commentsCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    publishedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// ─── Indexes ──────────────────────────────────────────────────────────────────
blogSchema.index({ author: 1 });
blogSchema.index({ status: 1 });
blogSchema.index({ tags: 1 });
blogSchema.index({ createdAt: -1 });

// Full-text search index on title and content
blogSchema.index({ title: "text", content: "text", tags: "text" });

// ─── Pre-save hook: auto-generate slug ───────────────────────────────────────
blogSchema.pre("save", async function (next) {
  if (!this.isModified("title") && this.slug) return next();

  try {
    const baseSlug = this.title
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, "")
      .trim()
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-");

    // Ensure uniqueness by appending timestamp if needed
    const existingBlog = await mongoose
      .model("Blog")
      .findOne({ slug: baseSlug, _id: { $ne: this._id } });

    this.slug = existingBlog ? `${baseSlug}-${Date.now()}` : baseSlug;

    // Auto-generate excerpt from content if not provided
    if (!this.excerpt && this.content) {
      this.excerpt = this.content.substring(0, 200).trim() + "...";
    }

    // Set publishedAt when status changes to published
    if (this.isModified("status") && this.status === "published" && !this.publishedAt) {
      this.publishedAt = new Date();
    }

    next();
  } catch (error) {
    next(error);
  }
});

const Blog = mongoose.model("Blog", blogSchema);

module.exports = Blog;
