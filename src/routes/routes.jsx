import DefaultLayout from "../layouts/DefaultLayout/DefaultLayout";
import CreateWordSet from "../pages/CreateWordSet";
import Login from "../pages/Login/Login";
import Register from "../pages/Register/Register";
import VerifyEmail from "../pages/VerifyEmail/VerifyEmail";
import ForgotPassword from "../pages/ForgotPassword/ForgotPassword";
import Setting from "../pages/Setting";
import {
  Collection,
  CollectionDetail,
  EditWordset,
  FriendPage,
  SearchPage,
  stats,
  TestPage,
} from "@pages/index";
import WordSetPage from "@pages/WordSetPage/WordSetPage";
import AdminHome from "@pages/AdminDashboard/AdminHome/AdminHome";
import AdminLayout from "@layouts/AdminLayout/AdminLayout";
import NotFound from "@pages/FallBack/NotFound/NotFound";
import Forbidden from "@pages/FallBack/Forbidden/Forbidden";
import UserDashboard from "@pages/AdminDashboard/UserDashboard/UserDashboard";
import WordSetDashboard from "@pages/AdminDashboard/WordSetDashboard/WordSetDashboard";
import ShopDashboard from "@pages/AdminDashboard/ShopDashboard/ShopDashboard";
import PaymentDashboard from "@pages/AdminDashboard/PaymentDashboard/PaymentDashboard";
import GamificationDashboard from "@pages/AdminDashboard/GamificationDashboard/GamificationDashboard";
import AiMonitorDashboard from "@pages/AdminDashboard/AiMonitorDashboard/AiMonitorDashboard";
import ModerationDashboard from "@pages/AdminDashboard/ModerationDashboard/ModerationDashboard";
import Homepage from "@pages/Homepage/Homepage/Homepage";
import MyWordSets from "@pages/Homepage/MyWordSets/MyWordSets";
import WordSetList from "@pages/Homepage/WordSetList/WordSetList";
import TermPage from "@pages/Term/Term";
import ProfileLayout from "@layouts/ProfileLayout/ProfileLayout";
import FlashCard from "@pages/Learning/FlashCard/FlashCard";
import MultipleChoice from "@pages/Learning/MultipleChoice/MultipleChoice";
import LearningLayout from "@layouts/LeaningLayout/LearningLayout";
import PostPage from "@pages/Profile/Profile/PostPage";
import CrystalStore from "@pages/CrystalStore/CrystalStore";
import PaymentResult from "@pages/PaymentResult/PaymentResult";
import Quests from "@pages/Quests/Quests";
import Shop from "@pages/Shop/Shop";
import Leaderboard from "@pages/Leaderboard/Leaderboard";
import BunSnap from "@pages/BunSnap/BunSnap";

const publicRoutes = [
  // Homepage
  { path: "/", Page: Homepage, Layout: DefaultLayout },
  { path: "/my-wordsets", Page: MyWordSets, Layout: DefaultLayout },
  { path: "/wordsets", Page: WordSetList, Layout: DefaultLayout },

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
  { path: "/payment-result", Page: PaymentResult, Layout: DefaultLayout },

  // FallBack
  { path: "/*", Page: NotFound },
  { path: "/404", Page: NotFound },
  { path: "/403", Page: Forbidden },
];

const privateRoutes = [
  { path: "/createwordset", Page: CreateWordSet, Layout: DefaultLayout },
  { path: "/stats", Page: stats, Layout: DefaultLayout },
  { path: "/quests", Page: Quests, Layout: DefaultLayout },
  { path: "/setting", Page: Setting, Layout: DefaultLayout },
  { path: "/collection", Page: Collection, Layout: DefaultLayout },
  { path: "/wordset/:id/edit", Page: EditWordset, Layout: DefaultLayout },

  // Learning
  { path: "/learning/:id/flashcard", Page: FlashCard, Layout: LearningLayout },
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
  { path: "/u/:username", Page: PostPage, Layout: ProfileLayout },
  { path: "/u/:username/friends", Page: FriendPage, Layout: ProfileLayout },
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
];

export { publicRoutes, privateRoutes, adminRoutes, guestRoutes };
