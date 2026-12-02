import { useEffect } from "react";
import classNames from "classnames/bind";
import { Users } from "lucide-react";
import styles from "./CommunityPage.module.css";
import { useUser } from "@/context/UserProvider/UserProvider";
import usePostPage from "@/features/profile/pages/Profile/usePostPage";
import { PostComposer, PostItem } from "@/features/profile/pages/Profile/PostPage";

const c = classNames.bind(styles);

function CommunityPage() {
  const { user } = useUser() || {};
  const { createPost, fetchPosts, posts, loading } = usePostPage();

  useEffect(() => {
    fetchPosts({ community: true });
  }, [fetchPosts]);

  return (
    <div className={c("communityPage")}>
      <div className={c("headerCard")}>
        <div className={c("titleGroup")}>
          <div className={c("iconBox")}>
            <Users size={22} />
          </div>
          <div>
            <h1 className={c("title")}>Cộng đồng Bunary</h1>
            <p className={c("subtitle")}>
              Chia sẻ từ vựng, ghi chú học tập và cột mốc cùng mọi người
            </p>
          </div>
        </div>
        <span className={c("postCount")}>{posts.length} bài viết</span>
      </div>

      {user?.id && (
        <PostComposer
          user={user}
          onCreatePost={(content, files) =>
            createPost(content, files, { community: true })
          }
        />
      )}

      <div className={c("feedList")}>
        {loading && posts.length === 0 ? (
          <div className={c("emptyState")}>Đang tải bài viết cộng đồng...</div>
        ) : posts.length === 0 ? (
          <div className={c("emptyState")}>
            Chưa có bài viết nào trong cộng đồng. Hãy là người đầu tiên chia sẻ!
          </div>
        ) : (
          posts.map((post) => <PostItem key={post.id} post={post} />)
        )}
      </div>
    </div>
  );
}

export default CommunityPage;
