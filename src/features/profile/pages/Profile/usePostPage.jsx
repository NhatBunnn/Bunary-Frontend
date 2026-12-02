import { useFetcher } from "@/api/fetcher";
import useAppBase from "@/hooks/useAppBase";
import { processImageForUpload } from "@/utils/imageProcessor";
import { useCallback, useState } from "react";

function usePostPage() {
  const { fetcher } = useFetcher();
  const { setLoading, loading, showNotification, te } = useAppBase();

  const [posts, setPosts] = useState([]);

  const fetchPosts = useCallback(
    async ({ username, isOwnProfile, community = false } = {}) => {
      setLoading(true);
      try {
        let url = "/api/v1/posts";
        if (!community) {
          url = isOwnProfile
            ? "/api/v1/posts/me"
            : `/api/v1/posts/username/${username}`;
        }

        const res = await fetcher({
          url,
          method: "GET",
          params: { page: 0, sort: "id,desc" },
        });

        setPosts(Array.isArray(res?.data) ? res.data : []);
      } catch (e) {
        setPosts([]);
        showNotification?.(te?.(e.errorCode) || e.message || "Không thể tải bài viết", "error");
      } finally {
        setLoading(false);
      }
    },
    [fetcher, setLoading, showNotification, te]
  );

  const createPost = async (content, files = [], options = {}) => {
    const formData = new FormData();
    formData.append(
      "post",
      new Blob([JSON.stringify({ content })], { type: "application/json" })
    );
    const processedFiles = await Promise.all(
      files.map((file) =>
        processImageForUpload(file, {
          maxWidth: 1920,
          maxHeight: 1920,
          quality: 0.92,
        })
      )
    );
    processedFiles.forEach((file) => {
      formData.append("mediaFile", file);
    });

    setLoading(true);
    try {
      const res = await fetcher({
        url: `/api/v1/posts`,
        method: "POST",
        data: formData,
      });
      if (res?.data) {
        setPosts((prev) => [res.data, ...prev]);
      } else {
        await fetchPosts(options);
      }
      showNotification?.("Đăng bài viết thành công", "success");
    } catch (e) {
      showNotification?.(te?.(e.errorCode) || e.message || "Đăng bài viết thất bại", "error");
    } finally {
      setLoading(false);
    }
  };

  return { createPost, loading, fetchPosts, posts };
}

export default usePostPage;
