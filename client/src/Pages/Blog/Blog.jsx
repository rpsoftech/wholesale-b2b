import Footer from "@/components/Footer/Footer";
import React, { useEffect, useState } from "react";
import { format } from "date-fns";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { useParams, useNavigate, Link } from "react-router-dom";
import ButtonLoading from "@/components/Loaders/ButtonLoading";
import { getBlogs } from "../../api/Public/publicApi";
import { CiCalendar } from "react-icons/ci";
import useFiltration from "../../Hooks/useFilteration";
import PaginationPublic from "../../components/PaginationComponent/PaginationPublic";
import { fetchBlogCategory } from "../../api/Admin/BlogApi";
import { Skeleton } from "../../components/ui/skeleton";

const Blog = () => {
  const [open, setOpen] = useState(false);
  const [showSearchOverlay, setShowSearchOverlay] = useState(false);
  const [expand, setExpand] = useState({});
  const [selectedDate, setSelectedDate] = useState(null);
  const [showCalendar, setShowCalendar] = useState(false);
  const [blogs, setBlogs] = useState([]);
  const [categories, setCategories] = useState([]);
  const [pagination, setPagination] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const {
    clearFilters,
    filters,
    handleFilterChangeHook,
    handlePaginationChange,
    debouncedSearch,
  } = useFiltration();

  const fetchBlogs = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await getBlogs({
        categorySlug: filters.categorySlug,
        page: filters.page || 1,
        limit: filters.pageSize || 10,
      });

      const blogsFromAPI = response?.data?.data?.blogs;

      if (!blogsFromAPI) {
        throw new Error("Invalid API response structure");
      }

      setBlogs(blogsFromAPI);
      setPagination(response.data.data.pagination || {});

      const res = await fetchBlogCategory();

      setCategories(res.data.data || []);
    } catch (err) {
      console.error("Error fetching blogs:", err);
      setError(err.message || "Failed to load blogs");
      setBlogs([]);
      setCategories([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const res = await fetchBlogCategory();
      setCategories(res.data.data || []);
    } catch (err) {
      console.log("Error fetching categories:", err);
      setCategories([]);
    }
  };

  useEffect(() => {
    window.scrollTo(0, 0);
    fetchCategories();
    fetchBlogs();
  }, []);

  useEffect(() => {
    fetchBlogs();
  }, [filters.limit, filters.page, filters.categorySlug]);

  const handleCategoryClick = (category) => {
    handleFilterChangeHook({
      target: {
        name: "categorySlug",
        value: category?.slug || "",
      },
    });
  };

  const handleClearFilter = () => {
    handleFilterChangeHook({
      target: {
        name: "categorySlug",
        value: "",
      },
    });
  };

  const activeCategory = filters.categorySlug
    ? categories.find((cat) => cat.slug === filters.categorySlug)
    : null;

  if (loading) {
    return (
      <div className={` bg-white max-w-[1500px] mx-auto`}>
        <div className="pt-6 pb-6 md:px-10 px-4 w-full">
          <div className="border-b-2 border-gray-700 pb-4">
            <h1 className="text-xl font-semibold">Blogs</h1>
          </div>

          <div className="flex lg:gap-5 flex-col lg:flex-row">
            <div className="flex-1">
              {/* Mobile View Skeleton */}
              <div className="lg:hidden">
                <div className="pt-6">
                  <div className="relative mb-6 overflow-hidden">
                    <Skeleton className="w-full h-96 rounded-none" />
                    <div className="absolute bottom-4 left-4 right-0 space-y-2">
                      <Skeleton className="h-4 w-3/4 bg-white" />
                      <Skeleton className="h-3 w-1/4 bg-white" />
                    </div>
                  </div>
                </div>

                <div className="w-full overflow-x-auto">
                  <div className="flex gap-3">
                    {[...Array(3)].map((_, index) => (
                      <div
                        key={index}
                        className="relative flex-shrink-0 w-[45%] h-[150px] overflow-hidden"
                      >
                        <Skeleton className="w-full h-full rounded-none" />
                        <div className="absolute bottom-3 left-3 right-3 space-y-1">
                          <Skeleton className="h-3 w-full bg-white" />
                          <Skeleton className="h-2 w-1/2 bg-white" />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Desktop View Skeleton */}
              <div className="hidden lg:block py-6">
                <div className="flex gap-3 h-[500px] lg:h-[350px] xl:h-[550px] 2xl:h-[600px]">
                  <div className="flex-1 h-full">
                    <div className="relative h-full overflow-hidden">
                      <Skeleton className="w-full h-full rounded-none" />
                      <div className="absolute bottom-4 left-4 right-0 space-y-2">
                        <Skeleton className="h-5 w-3/4 bg-white" />
                        <Skeleton className="h-4 w-1/4 bg-white" />
                      </div>
                    </div>
                  </div>

                  <div className="flex-1 flex flex-col gap-3 h-full">
                    <div className="flex-1 h-1/2">
                      <div className="relative h-full overflow-hidden">
                        <Skeleton className="w-full h-full rounded-none" />
                        <div className="absolute bottom-4 left-4 right-0 space-y-2">
                          <Skeleton className="h-5 w-3/4 bg-white" />
                          <Skeleton className="h-4 w-1/4 bg-white" />
                        </div>
                      </div>
                    </div>

                    <div className="flex-1 h-1/2 flex gap-3">
                      {[...Array(2)].map((_, index) => (
                        <div
                          key={index}
                          className="flex-1 relative overflow-hidden"
                        >
                          <Skeleton className="w-full h-full rounded-none" />
                          <div className="absolute bottom-4 left-4 right-0 space-y-2">
                            <Skeleton className="h-5 w-3/4 bg-white" />
                            <Skeleton className="h-4 w-1/4 bg-white" />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="lg:w-[300px] lg:pl-0 xl:w-[350px] xl:pl-0">
              <div className="pt-6 hidden lg:block">
                {/* Title Skeleton */}
                <Skeleton className="h-7 w-1/3 mb-4" />

                {/* Categories List Skeleton */}
                <div className="mb-6 bg-white space-y-2 text-sm xl:text-base">
                  {[...Array(4)].map((_, index) => (
                    <div
                      key={index}
                      className="max-w-sm bg-white mx-auto overflow-hidden my-4"
                    >
                      {/* Image Skeleton */}
                      <Skeleton className="w-full h-40 lg:h-40 xl:h-52 rounded-none" />

                      {/* Content Skeleton */}
                      <div className="p-4 space-y-2">
                        <Skeleton className="h-5 w-3/4" />
                        <div className="space-y-1">
                          <Skeleton className="h-3 w-full" />
                          <Skeleton className="h-3 w-4/5" />
                          <Skeleton className="h-3 w-2/3" />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (blogs.length === 0) {
    return null;
  }

  const handlePageChange = (page) => {
    handlePaginationChange(page, filters.pageSize);
  };

  return (
    <div className={` bg-white max-w-[1500px] mx-auto`}>
      <div className="pt-6 pb-6 md:px-10 px-4 w-full">
        <div className="border-b-2 border-gray-700 pb-4">
          <h1 className="text-xl font-semibold">Blogs</h1>
        </div>

        <div className="flex lg:gap-5 flex-col lg:flex-row">
          <div className="flex-1">
            <div className="flex justify-between items-center pt-6">
              <h2 className="text-lg sm:text-lg font-normal">
                {activeCategory ? activeCategory.name : "All"} Blogs
              </h2>
              {activeCategory && (
                <button
                  onClick={handleClearFilter}
                  className="text-xs xl:text-sm text-brown hover:underline cursor-pointer"
                >
                  Clear filter
                </button>
              )}
            </div>
            {/* Categories - mobile */}
            <div className="pt-4 lg:hidden">
              {/* <h2 className="text-lg sm:text-xl font-normal mb-4">
                Categories
              </h2> */}
              <div className="mb-2 bg-white  flex flex-wrap gap-2">
                <div className="flex flex-row items-center space-x-2 overflow-x-auto whitespace-nowrap scrollbarWidthNone">
                  <button
                    onClick={handleClearFilter}
                    className={`px-4 py-2 rounded-full text-xs sm:text-sm cursor-pointer ${
                      !activeCategory
                        ? "bg-[#CE967E] text-white"
                        : "bg-gray-100 text-gray-800"
                    }`}
                  >
                    All Blogs
                  </button>
                  {categories.map((category) => (
                    <div key={category.id}>
                      <button
                        onClick={() => handleCategoryClick(category)}
                        className={`px-4 py-2 rounded-full text-xs sm:text-sm cursor-pointer ${
                          activeCategory?.id === category.id
                            ? "bg-[#CE967E] text-white"
                            : "bg-gray-100 text-gray-800"
                        }`}
                      >
                        {category.name}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div className="lg:hidden">
              <div className="py-4">
                {blogs.slice(0, 1).map((blog, index) => (
                  <Link to={`/blogs/${blog.slug}`} key={index} className="relative mb-6 overflow-hidden">
                    <img
                      src={blog.coverImage}
                      alt={blog.title}
                      className="w-full h-96 object-cover "
                    />
                    <div className="absolute bottom-4 left-4 right-0">
                      <h2 className="text-lg lg:text-sm xl:text-lg text-white font-semibold">
                        {blog.title}
                      </h2>
                      <p className="text-sm text-white">
                        {format(new Date(blog.publishedAt), "dd MMM, yyyy")}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>

              <div
                className="w-full overflow-x-auto"
                style={{
                  scrollSnapType: "x mandatory",
                  scrollbarWidth: "none",
                  msOverflowStyle: "none",
                }}
              >
                <div className="flex gap-3">
                  {blogs.slice(1, 4).map((blog, index) => (
                    <Link
                      to={`/blogs/${blog.slug}`}
                      key={index}
                      className="relative flex-shrink-0 w-[45%] h-[150px]  overflow-hidden scroll-snap-align-start"
                    >
                      <img
                        src={blog.coverImage}
                        alt={blog.title}
                        className="w-full h-96 object-fill "
                      />
                      <div className="absolute bottom-3 left-3 right-3">
                        <h2 className="text-xs text-white font-medium sm:font-semibold">
                          {blog.title}
                        </h2>
                        <p className="text-[10px] text-white">
                          {format(new Date(blog.publishedAt), "dd MMM, yyyy")}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            <div className="hidden lg:block py-4">
              <div className="flex gap-3 h-[500px] lg:h-[350px] xl:h-[550px] 2xl:h-[600px]">
                <div className="flex-1 h-full relative overflow-hidden">
                  {blogs.slice(0, 1).map((blog, index) => (
                    <Link
                      to={`/blogs/${blog.slug}`}
                      key={index}
                      className="relative h-full overflow-hidden group"
                    >
                      <img
                        src={blog.coverImage}
                        alt={blog.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-all duration-300 ease-in-out"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent via-black/20" />
                      <div className="absolute bottom-4 left-4 right-0 space-y-2">
                        <h2 className="text-lg lg:text-sm xl:text-lg text-white font-medium">
                          {blog.title}
                        </h2>
                        <p className="text-base lg:text-xs xl:text-base text-white/90 font-medium">
                          {format(new Date(blog.publishedAt), "dd MMM, yyyy")}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>

                <div className="flex-1 flex flex-col gap-3 h-full">
                  <div className="flex-1 lg:h-[46%] xl:h-[48%] relative overflow-hidden">
                    {blogs.slice(1, 2).map((blog, index) => (
                      <Link
                        to={`/blogs/${blog.slug}`}
                        key={index}
                        className="relative h-full overflow-hidden group"
                      >
                        <img
                          src={blog.coverImage}
                          alt={blog.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-all duration-300 ease-in-out"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent via-black/20" />
                        <div className="absolute bottom-4 left-4 right-0 space-y-2">
                          <h2 className="text-lg lg:text-sm xl:text-lg text-white font-medium max-w-sm">
                            {blog.title}
                          </h2>
                          <p className="text-base lg:text-xs xl:text-base text-white/90">
                            {format(new Date(blog.publishedAt), "dd MMM, yyyy")}
                          </p>
                        </div>
                      </Link>
                    ))}
                  </div>

                  {/* Bottom two blogs - each takes half height */}
                  <div className="flex-1 h-1/2 flex gap-3">
                    {blogs.slice(2, 4).map((blog, index) => (
                      <Link
                        to={`/blogs/${blog.slug}`}
                        key={index}
                        className="flex-1 relative overflow-hidden group"
                      >
                        <img
                          src={blog.coverImage}
                          alt={blog.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-all duration-300 ease-in-out"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent via-black/20" />
                        <div className="absolute bottom-4 left-4 right-0 space-y-2">
                          <h2 className="text-lg lg:text-xs xl:text-[16px]  text-white font-medium">
                            {blog.title}
                          </h2>
                          <p className="text-sm lg:text-xs xl:text-sm text-white/90">
                            {format(new Date(blog.publishedAt), "dd MMM, yyyy")}
                          </p>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Regular Blogs - Only this section will be filtered */}
            <div className="py-4">
              <>
                {blogs.slice(4) && (
                  <>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {blogs.length > 0 ? (
                        blogs.slice(4).map((blog, index) => (
                          <Link to={`/blogs/${blog.slug}`} key={index}>
                            <div className="bg-white overflow-hidden group hover:scale-105 hover:shadow-sm transition-all duration-300 ease-in-out">
                              <img
                                src={blog.coverImage}
                                alt={blog.title}
                                className="w-full h-[150px] md:h-[190px] object-fill "
                              />
                              <div className="p-2 sm:p-4">
                                <h2 className="text-sm sm:text-sm lg:text-xs xl:text-sm text-black font-medium sm:font-semibold mb-2 line-clamp-3">
                                  {blog.title}
                                </h2>
                                <p className="text-[10px] sm:text-sm lg:text-xs xl:text-sm flex items-center gap-1 barlow tracking-wider text-[#6A6A6A] mb-2">
                                  <CiCalendar className="size-4" />
                                  {format(
                                    new Date(blog.publishedAt),
                                    "dd MMM, yyyy"
                                  )}
                                </p>
                                <div
                                  className={`text-[12px] sm:text-sm lg:text-[10px] xl:text-sm text-[#6A6A6A] mt-1 ${
                                    expand[index] ? "" : ""
                                  }`}
                                >
                                  {blog.description || ""}{" "}
                                  {!expand[index] && (
                                    <span
                                      className="text-[10px] sm:text-sm lg:text-[10px] xl:text-sm text-[#0075FF] group-hover:underline  cursor-pointer"
                                      onClick={() => handleExpand(index)}
                                    >
                                      More
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>
                          </Link>
                        ))
                      ) : (
                        <div className="col-span-3 text-center py-10 text-gray-500">
                          No blogs found in this category
                        </div>
                      )}
                    </div>
                    {/* <div className="p-2 md:p-4 border-t">
                      <PaginationPublic
                        currentPage={Number(
                          pagination.currentPage || filters.page
                        )}
                        totalPages={Number(pagination.totalPages)}
                        onPageChange={handlePageChange}
                        pageSize={Number(filters.pageSize)}
                      />
                    </div> */}
                  </>
                )}
              </>
            </div>
          </div>

          <div className="lg:w-[300px] lg:pl-0 xl:w-[350px] xl:pl-0">
            <div className="pt-6 hidden lg:block">
              <h2 className="text-xl font-semibold mb-4">Featured Post</h2>
              <div className="mb-6 bg-white  space-y-2 text-sm xl:text-base">
                {/* <button
                  onClick={handleClearFilter}
                  className={`w-full text-left cp px-4 py-2  ${
                    !activeCategory
                      ? "bg-brown text-white"
                      : "hover:bg-gray-200"
                  }`}
                >
                  All Categories
                </button> */}
                {categories.map((category) => (
                  <>
                    <div
                      key={category.id}
                      onClick={() => handleCategoryClick(category)}
                      className={`max-w-sm  ${
                        activeCategory?.id === category.id
                          ? "border-2 border-brown"
                          : "bg-white "
                      } mx-auto  hover:shadow-lg cp   overflow-hidden my-4`}
                    >
                      <img
                        src={category.imageUrl}
                        alt="Card Image"
                        className="w-full h-40 lg:h-40 xl:h-52 object-cover"
                      />
                      <div className="p-4">
                        <h2 className="text-md font-semibold text-gray-800">
                          {category.name}
                        </h2>

                        <p className="text-gray-700 text-xs lg:text-xs xl:text-[13px] mt-1">
                          {category.description}
                        </p>
                      </div>
                    </div>
                    {/* <button
                      key={category.id}
                      onClick={() => handleCategoryClick(category)}
                      className={`w-full text-left cp px-4 py-2  ${
                        activeCategory?.id === category.id
                          ? "bg-brown text-white"
                          : "hover:bg-gray-200"
                      }`}
                    >
                      {category.name}
                    </button> */}
                  </>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Blog;
