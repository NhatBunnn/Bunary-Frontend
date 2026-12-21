import DefaultLayout from "../layouts/DefaultLayout/DefaultLayout";
import CreateWordSet from "../features/wordsets/pages/CreateWordSet";
import Login from "../features/auth/pages/Login/Login";
import Register from "../features/auth/pages/Register/Register";
import VerifyEmail from "../features/auth/pages/VerifyEmail/VerifyEmail";
import ForgotPassword from "../features/auth/pages/ForgotPassword/ForgotPassword";
import Setting from "../features/setting/pages";
import {
  Collection,
  CollectionDetail,
  EditWordset,
  FriendPage,
  SearchPage,
  stats,
  TestPage,
} from "@pages/index";
import WordSetPage from "@/features/wordsets/pages/WordSetPage/WordSetPage";
import AdminHome from "@/features/admin/pages/AdminHome/AdminHome";
import AdminLayout from "@layouts/AdminLayout/AdminLayout";
import NotFound from "@pages/FallBack/NotFound/NotFound";
import Forbidden from "@pages/FallBack/Forbidden/Forbidden";
import UserDashboard from "@/features/admin/pages/UserDashboard/UserDashboard";
import WordSetDashboard from "@/features/admin/pages/WordSetDashboard/WordSetDashboard";
import GrammarDashboard from "@/features/admin/pages/GrammarDashboard/GrammarDashboard";
import TypingDashboard from "@/features/admin/pages/TypingDashboard/TypingDashboard";
import GrammarEditorMockup from "@/features/admin/pages/GrammarEditorMockup/GrammarEditorMockup";
import ShopDashboard from "@/features/admin/pages/ShopDashboard/ShopDashboard";
import PaymentDashboard from "@/features/admin/pages/PaymentDashboard/PaymentDashboard";
import GamificationDashboard from "@/features/admin/pages/GamificationDashboard/GamificationDashboard";
import AiMonitorDashboard from "@/features/admin/pages/AiMonitorDashboard/AiMonitorDashboard";
import ModerationDashboard from "@/features/admin/pages/ModerationDashboard/ModerationDashboard";
import ChangelogDashboard from "@/features/admin/pages/ChangelogDashboard/ChangelogDashboard";
import Homepage from "@/features/home/pages/Homepage/Homepage";
import MyWordSets from "@/features/home/pages/MyWordSets/MyWordSets";
import WordSetList from "@/features/home/pages/WordSetList/WordSetList";
import WordSetTopicDetail from "@/features/home/pages/WordSetList/WordSetTopicDetail";
import TermPage from "@/features/wordsets/pages/Term/Term";
import ProfileLayout from "@layouts/ProfileLayout/ProfileLayout";
import FlashCard from "@/features/learning/pages/FlashCard/FlashCard";
import MultipleChoice from "@/features/learning/pages/MultipleChoice/MultipleChoice";
import WordSetPractice from "@/features/learning/pages/WordSetPractice/WordSetPractice";
import LearningLayout from "@layouts/LeaningLayout/LearningLayout";
import PostPage from "@/features/profile/pages/Profile/PostPage";
import CrystalStore from "@/features/payment/pages/CrystalStore/CrystalStore";
import PaymentResult from "@/features/payment/pages/PaymentResult/PaymentResult";
import Quests from "@/features/quest/pages/Quests";
import Shop from "@/features/shop/pages/Shop";
import Leaderboard from "@/features/leaderboard/pages/Leaderboard";
import BunSnap from "@/features/bunsnap/pages/BunSnap";
import CommunityPage from "@/features/community/pages/CommunityPage";
import YtLessonList from "@/features/ytLessons/pages/YtLessonList/YtLessonList";
import YtLessonDetail from "@/features/ytLessons/pages/YtLessonDetail/YtLessonDetail";
import StudyPlan from "@/features/studyPlan/pages/StudyPlan/StudyPlan";
import GrammarRoadmap from "@/features/grammar/pages/GrammarRoadmap/GrammarRoadmap";
import GrammarDetail from "@/features/grammar/pages/GrammarDetail/GrammarDetail";
import GrammarPractice from "@/features/grammar/pages/GrammarPractice/GrammarPractice";
import SentenceTopics from "@/features/sentenceTyping/pages/SentenceTopics/SentenceTopics";
import SentenceLessonDetail from "@/features/sentenceTyping/pages/SentenceLessonDetail/SentenceLessonDetail";
import SentenceStudio from "@/features/sentenceTyping/pages/SentenceStudio/SentenceStudio";
import DictionaryPage from "@/features/dictionary/pages/DictionaryPage/DictionaryPage";
import DictionaryMockup from "@/features/dictionary/pages/DictionaryMockup/DictionaryMockup";
import HomePreviewPage from "@/features/homePreview/pages/HomePreviewPage";
import FeatureRequests from "@/features/feedback/pages/FeatureRequests";
import Changelog from "@/features/feedback/pages/Changelog";

const publicRoutes = [
  // FallBack
  { path: "/home-preview", Page: HomePreviewPage },
  { path: "/*", Page: NotFound },
  { path: "/404", Page: NotFound },
  { path: "/403", Page: Forbidden },
];

const privateRoutes = [
  // Homepage
  { path: "/", Page: Homepage, Layout: DefaultLayout },
  { path: "/study-plan", Page: StudyPlan, Layout: DefaultLayout },
  { path: "/grammar", Page: GrammarRoadmap, Layout: DefaultLayout },
  { path: "/grammar/:stt", Page: GrammarDetail, Layout: DefaultLayout },
  { path: "/grammar/:stt/practice", Page: GrammarPractice, Layout: DefaultLayout },
  { path: "/grammar/:stt/:subId", Page: GrammarDetail, Layout: DefaultLayout },
  { path: "/grammar/:stt/:subId/practice", Page: GrammarPractice, Layout: DefaultLayout },
  { path: "/sentence-typing", Page: SentenceTopics, Layout: DefaultLayout },
  { path: "/sentence-typing/:topicId", Page: SentenceTopics, Layout: DefaultLayout },
  { path: "/sentence-typing/:topicId/:lessonId", Page: SentenceLessonDetail, Layout: DefaultLayout },
  { path: "/sentence-typing/:topicId/:lessonId/practice", Page: SentenceStudio, Layout: DefaultLayout },
  { path: "/my-wordsets", Page: MyWordSets, Layout: DefaultLayout },
  { path: "/wordsets", Page: WordSetList, Layout: DefaultLayout },
  { path: "/wordsets/topics/:topicId", Page: WordSetTopicDetail, Layout: DefaultLayout },
  { path: "/dictionary", Page: DictionaryMockup, Layout: DefaultLayout },
  { path: "/dictionary-old", Page: DictionaryPage, Layout: DefaultLayout },

  { path: "/terms", Page: TermPage, Layout: DefaultLayout },
  { path: "/wordset", Page: WordSetPage, Layout: DefaultLayout },
  { path: "/wordset/:id", Page: WordSetPage, Layout: DefaultLayout },
  { path: "/wordset/:id/:slug", Page: WordSetPage, Layout: DefaultLayout },
  { path: "/search", Page: SearchPage, Layout: DefaultLayout },

  {
    path: "/collection/:id/wordsets",
    Page: CollectionDetail,
    Layout: DefaultLayout,
  },

  // Store & Payment
  { path: "/store", Page: CrystalStore, Layout: DefaultLayout },
  { path: "/shop", Page: Shop, Layout: DefaultLayout },
  { path: "/leaderboard", Page: Leaderboard, Layout: DefaultLayout },
  { path: "/bunsnap", Page: BunSnap, Layout: DefaultLayout },
  { path: "/yt-lessons", Page: YtLessonList, Layout: DefaultLayout },
  { path: "/yt-lessons/:id", Page: YtLessonDetail },
  { path: "/community", Page: CommunityPage, Layout: DefaultLayout },
  { path: "/payment-result", Page: PaymentResult, Layout: DefaultLayout },

  { path: "/createwordset", Page: CreateWordSet, Layout: DefaultLayout },
  { path: "/stats", Page: stats, Layout: DefaultLayout },
  { path: "/quests", Page: Quests, Layout: DefaultLayout },
  { path: "/feature-requests", Page: FeatureRequests, Layout: DefaultLayout },
  { path: "/changelog", Page: Changelog, Layout: DefaultLayout },
  { path: "/setting", Page: Setting, Layout: DefaultLayout },
  { path: "/collection", Page: Collection, Layout: DefaultLayout },
  { path: "/wordset/:id/edit", Page: EditWordset, Layout: DefaultLayout },

  // Learning
  { path: "/learning/:id/flashcard", Page: FlashCard, Layout: LearningLayout },
  {
    path: "/learning/:id/practice",
    Page: WordSetPractice,
    Layout: DefaultLayout,
  },
  {
    path: "/learning/:id/multiple-choice",
    Page: MultipleChoice,
    Layout: LearningLayout,
  },

  {
    path: "/learning/:id/test",
    Page: TestPage,
    Layout: LearningLayout,
  },

  // Profile
  { path: "/:handle", Page: PostPage, Layout: ProfileLayout },
  { path: "/:handle/friends", Page: FriendPage, Layout: ProfileLayout },
];

const guestRoutes = [
  { path: "/login", Page: Login },
  { path: "/register", Page: Register },
  { path: "/verify-email", Page: VerifyEmail },
  { path: "/forgot-password", Page: ForgotPassword },
];

const adminRoutes = [
  {
    path: "/admin",
    Page: AdminHome,
    Layout: AdminLayout,
    roles: ["ADMIN"],
  },
  {
    path: "/admin/user",
    Page: UserDashboard,
    Layout: AdminLayout,
    roles: ["ADMIN"],
  },

  {
    path: "/admin/wordset",
    Page: WordSetDashboard,
    Layout: AdminLayout,
    roles: ["ADMIN"],
  },
  {
    path: "/admin/grammar",
    Page: GrammarDashboard,
    Layout: AdminLayout,
    roles: ["ADMIN"],
  },
  {
    path: "/admin/typing",
    Page: TypingDashboard,
    Layout: AdminLayout,
    roles: ["ADMIN"],
  },
  {
    path: "/admin/grammar/editor",
    Page: GrammarEditorMockup,
    Layout: AdminLayout,
    roles: ["ADMIN"],
  },
  {
    path: "/admin/shop",
    Page: ShopDashboard,
    Layout: AdminLayout,
    roles: ["ADMIN"],
  },
  {
    path: "/admin/payments",
    Page: PaymentDashboard,
    Layout: AdminLayout,
    roles: ["ADMIN"],
  },
  {
    path: "/admin/gamification",
    Page: GamificationDashboard,
    Layout: AdminLayout,
    roles: ["ADMIN"],
  },
  {
    path: "/admin/ai",
    Page: AiMonitorDashboard,
    Layout: AdminLayout,
    roles: ["ADMIN"],
  },
  {
    path: "/admin/moderation",
    Page: ModerationDashboard,
    Layout: AdminLayout,
    roles: ["ADMIN"],
  },
  {
    path: "/admin/changelog",
    Page: ChangelogDashboard,
    Layout: AdminLayout,
    roles: ["ADMIN"],
  },
];

export { publicRoutes, privateRoutes, adminRoutes, guestRoutes };
