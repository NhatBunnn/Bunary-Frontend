import WordSetList from "@/features/wordsets/components/WordSetList/WordSetList";
import styles from "./Homepage.module.css";
import { bindClass } from "@/utils/classnames";
import TitleSection from "@/components/TitleSection";
import { UserList } from "@/features/user/components";
import Button from "@/components/Button/Button";
import YtLessonSlider from "@/features/ytLessons/components/YtLessonSlider/YtLessonSlider";
import Tabs from "../components/Tabs/Tabs";
import DailyCheckInCard from "../components/DailyCheckInCard/DailyCheckInCard";
import TodayPlanCard from "../components/TodayPlanCard/TodayPlanCard";
import {
  faArrowRight,
  faFire,
  faStar,
  faVideo,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

const c = bindClass(styles);

function Homepage() {
  return (
    <div className={c("Homepage")}>
      <div className={c("topBar")}>
        <Tabs />
        <DailyCheckInCard />
      </div>
      <TodayPlanCard />
      <TitleSection
        icon={faVideo}
        title="Học qua video"
        onTop={true}
        subtitle="Learn English through videos"
      >
        <Button
          label="Xem chi tiết"
          to="/yt-lessons"
          variant="plain"
          endIcon={<FontAwesomeIcon icon={faArrowRight} />}
        />
      </TitleSection>
      <YtLessonSlider />
      <TitleSection
        icon={faFire}
        title="Phổ biến nhất"
        onTop={true}
        subtitle="What others are learning"
      >
        <Button
          label="Xem chi tiết"
          to="/wordsets"
          variant="plain"
          endIcon={<FontAwesomeIcon icon={faArrowRight} />}
        />
      </TitleSection>
      <WordSetList />
      <TitleSection
        icon={faStar}
        title="Mới nhất"
        onTop={true}
        subtitle="What others are learning"
      >
        <Button
          label="Xem chi tiết"
          to="/wordsets"
          variant="plain"
          endIcon={<FontAwesomeIcon icon={faArrowRight} />}
        />
      </TitleSection>
      <WordSetList initialSort="createdAt,desc" />
      <TitleSection
        title="Gợi ý bạn bè"
        onTop={true}
        subtitle="What others are learning"
      />
      <UserList />
    </div>
  );
}

export default Homepage;
