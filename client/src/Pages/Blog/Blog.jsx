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
      <div className="flex justify-center items-center h-screen">
        <ButtonLoading color="#ff80b5" />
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
    <div className={` bg-white`}>
      <div className="pt-6 pb-6 md:px-10 px-4 w-full">
        <div className="border-b-2 border-gray-700 pb-4">
          <h1 className="text-xl font-semibold">Blogs</h1>
        </div>

        <div className="flex lg:gap-5 flex-col lg:flex-row">
          <div className="flex-1">
            <div className="lg:hidden">
              <div className="pt-6">
                {blogs.slice(0, 1).map((blog, index) => (
                  <div key={index} className="relative mb-6 overflow-hidden">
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
                  </div>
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
                  {blogs.slice(1).map((blog, index) => (
                    <div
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
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="hidden lg:block py-6">
              <div className="flex gap-3 h-[500px] lg:h-[350px] xl:h-[550px] 2xl:h-[600px]">
                <div className="flex-1 h-full">
                  <Link to={`/blogs/${blogs[0]?.slug}`}>
                    {blogs.slice(0, 1).map((blog, index) => (
                      <div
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
                      </div>
                    ))}
                  </Link>
                </div>

                <div className="flex-1 flex flex-col gap-3 h-full">
                  <div className="flex-1 h-1/2">
                    <Link to={`/blogs/${blogs[1]?.slug}`}>
                      {blogs.slice(1, 2).map((blog, index) => (
                        <div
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
                              {format(
                                new Date(blog.publishedAt),
                                "dd MMM, yyyy"
                              )}
                            </p>
                          </div>
                        </div>
                      ))}
                    </Link>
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
                          <h2 className="text-lg lg:text-xs xl:text-lg 2xl:text-xl text-white font-medium">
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

            {/* Categories - mobile */}
            <div className="pt-6 lg:hidden">
              <h2 className="text-lg sm:text-xl font-normal mb-4">
                Categories
              </h2>
              <div className="mb-6 bg-white  flex flex-wrap gap-2">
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
                  <button
                    key={category.id}
                    onClick={() => handleCategoryClick(category)}
                    className={`px-4 py-2 rounded-full text-xs sm:text-sm cursor-pointer ${
                      activeCategory?.id === category.id
                        ? "bg-[#CE967E] text-white"
                        : "bg-gray-100 text-gray-800"
                    }`}
                  >
                    {category.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Regular Blogs - Only this section will be filtered */}
            <div>
              <>
                {blogs.slice(4) && (
                  <>
                    <div className="flex justify-between items-center mb-4">
                      <h2 className="text-lg sm:text-xl font-normal">
                        {activeCategory ? activeCategory.name : "All"} Blogs
                      </h2>
                      {activeCategory && (
                        <button
                          onClick={handleClearFilter}
                          className="text-xs sm:text-sm text-brown hover:underline cursor-pointer"
                        >
                          Clear filter
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                      {blogs.length > 0 ? (
                        blogs.slice(4).map((blog, index) => (
                          <Link to={`/blogs/${blog.slug}`} key={index}>
                            <div className="bg-white overflow-hidden group hover:scale-105 hover:shadow-sm transition-all duration-300 ease-in-out">
                              <img
                                src={blog.coverImage}
                                alt={blog.title}
                                className="w-full h-[150px] md:h-[190px] object-cover "
                              />
                              <div className="p-2 sm:p-4">
                                <h2 className="text-xs sm:text-sm text-black font-medium sm:font-semibold mb-2 line-clamp-3">
                                  {blog.title}
                                </h2>
                                <p className="text-[10px] sm:text-sm flex items-center gap-1 barlow tracking-wider text-[#6A6A6A] mb-2">
                                  <CiCalendar className="size-4" />
                                  {format(
                                    new Date(blog.publishedAt),
                                    "dd MMM, yyyy"
                                  )}
                                </p>
                                <div
                                  className={`text-[10px] sm:text-sm text-[#6A6A6A] mt-1 ${
                                    expand[index] ? "" : ""
                                  }`}
                                >
                                  {blog.description || ""}{" "}
                                  {!expand[index] && (
                                    <span
                                      className="text-[10px] sm:text-sm text-[#0075FF] group-hover:underline  cursor-pointer"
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

          <div className="lg:w-[250px] lg:pl-5 xl:w-[350px] xl:pl-5">
            <div className="pt-6 hidden lg:block">
              <h2 className="text-xl font-semibold mb-4">Categories</h2>
              <div className="mb-6 bg-white  space-y-2 text-sm xl:text-base">
                <button
                  onClick={handleClearFilter}
                  className={`w-full text-left cp px-4 py-2  ${
                    !activeCategory
                      ? "bg-brown text-white"
                      : "hover:bg-gray-200"
                  }`}
                >
                  All Categories
                </button>
                {categories.map((category) => (
                  <button
                    key={category.id}
                    onClick={() => handleCategoryClick(category)}
                    className={`w-full text-left cp px-4 py-2  ${
                      activeCategory?.id === category.id
                        ? "bg-brown text-white"
                        : "hover:bg-gray-200"
                    }`}
                  >
                    {category.name}
                  </button>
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
