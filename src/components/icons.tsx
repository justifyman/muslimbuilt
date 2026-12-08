import type { IconDefinition } from "@fortawesome/fontawesome-common-types";
import {
  faInstagram,
  faXTwitter,
  faLinkedin,
  faYoutube,
  faDribbble,
  faGithub,
  faBehance,
  faDiscord,
} from "@fortawesome/free-brands-svg-icons";
import {
  faBell as faBellRegular,
  faBookmark as faBookmarkRegular,
  faBuilding as faBuildingRegular,
  faCalendar as faCalendarRegular,
  faCircleCheck as faCircleCheckRegular,
  faCircleQuestion as faCircleQuestionRegular,
  faCircleXmark as faCircleXmarkRegular,
  faClock as faClockRegular,
  faComment as faCommentRegular,
  faComments as faCommentsRegular,
  faCompass as faCompassRegular,
  faEnvelope as faEnvelopeRegular,
  faEye as faEyeRegular,
  faFolder as faFolderRegular,
  faFolderOpen as faFolderOpenRegular,
  faHandshake as faHandshakeRegular,
  faHeart as faHeartRegular,
  faHourglassHalf as faHourglassRegular,
  faHouse as faHouseRegular,
  faImage as faImageRegular,
  faImages as faImagesRegular,
  faLightbulb as faLightbulbRegular,
  faMoon as faMoonRegular,
  faPaperPlane as faPaperPlaneRegular,
  faPenToSquare as faPenToSquareRegular,
  faShareFromSquare as faShareRegular,
  faSquarePlus as faSquarePlusRegular,
  faSun as faSunRegular,
  faTrashCan as faTrashCanRegular,
  faUser as faUserRegular,
} from "@fortawesome/free-regular-svg-icons";
import {
  faArrowDown,
  faArrowLeft,
  faArrowRight,
  faArrowUp,
  faArrowUpRightFromSquare,
  faAt,
  faBars,
  faBell,
  faBook,
  faBookmark,
  faBriefcase,
  faBuilding,
  faBullhorn,
  faCaretUp,
  faCheck,
  faCheckDouble,
  faChevronDown,
  faChevronLeft,
  faChevronRight,
  faChevronUp,
  faCircleInfo,
  faCircleNotch,
  faCode,
  faCoins,
  faComment,
  faCommentDots,
  faComments,
  faDesktop,
  faEllipsis,
  faFire,
  faFolder,
  faFolderPlus,
  faGear,
  faGlobe,
  faGraduationCap,
  faHammer,
  faHandHoldingDollar,
  faHandshake,
  faHashtag,
  faHeart,
  faHouse,
  faImages,
  faLandmark,
  faLightbulb,
  faLink,
  faLocationDot,
  faLock,
  faMagnifyingGlass,
  faMinus,
  faMoneyBill,
  faPalette,
  faPen,
  faPenNib,
  faPlay,
  faPlus,
  faReply,
  faRightFromBracket,
  faRocket,
  faRotateRight,
  faSchool,
  faScroll,
  faShareNodes,
  faShield,
  faShieldHalved,
  faStore,
  faTableCellsLarge,
  faTriangleExclamation,
  faTrophy,
  faUpload,
  faUser,
  faUserGroup,
  faUserMinus,
  faUserPlus,
  faUserShield,
  faWandMagicSparkles,
  faWrench,
  faXmark,
} from "@fortawesome/free-solid-svg-icons";
import type { SVGProps } from "react";

/**
 * Font Awesome icons rendered as plain inline SVG, so they work in server components and size with
 * Tailwind classes (`size-4`, …) like any other element. Width/height default to 1em through
 * attributes, which any class overrides.
 */
export type IconProps = SVGProps<SVGSVGElement>;
export type Icon = (props: IconProps) => React.JSX.Element;

function fa(def: IconDefinition): Icon {
  const [w, h, , , path] = def.icon;
  const paths = Array.isArray(path) ? path : [path];
  function FaIcon(props: IconProps) {
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox={`0 0 ${w} ${h}`}
        width="1em"
        height="1em"
        fill="currentColor"
        aria-hidden="true"
        focusable="false"
        data-icon={def.iconName}
        {...props}
      >
        {paths.map((d, i) => (
          <path key={i} d={d} />
        ))}
      </svg>
    );
  }
  FaIcon.displayName = `Icon(${def.iconName})`;
  return FaIcon;
}

// Names follow what the components already use, so call sites read naturally.
export const ArrowBigDown = fa(faArrowDown);
export const ArrowBigUp = fa(faArrowUp);
export const ArrowDown = fa(faArrowDown);
export const ArrowLeft = fa(faArrowLeft);
export const ArrowRight = fa(faArrowRight);
export const ArrowUp = fa(faArrowUp);
export const ArrowUpRight = fa(faArrowUpRightFromSquare);
export const AtSign = fa(faAt);
export const BadgeCheck = fa(faCircleCheckRegular);
export const Bell = fa(faBellRegular);
export const BellFilled = fa(faBell);
export const Bookmark = fa(faBookmarkRegular);
export const BookmarkFilled = fa(faBookmark);
export const Briefcase = fa(faBriefcase);
export const Building2 = fa(faBuildingRegular);
export const CalendarClock = fa(faHourglassRegular);
export const CalendarDays = fa(faCalendarRegular);
export const Check = fa(faCheck);
export const CheckCheck = fa(faCheckDouble);
export const CheckIcon = Check;
export const ChevronDown = fa(faChevronDown);
export const ChevronDownIcon = ChevronDown;
export const ChevronLeft = fa(faChevronLeft);
export const ChevronRight = fa(faChevronRight);
export const ChevronRightIcon = ChevronRight;
export const ChevronUp = fa(faChevronUp);
export const ChevronUpIcon = ChevronUp;
export const CaretUp = fa(faCaretUp);
export const SquarePlus = fa(faSquarePlusRegular);
export const CircleCheckIcon = fa(faCircleCheckRegular);
export const Clock = fa(faClockRegular);
export const CodeXml = fa(faCode);
export const Coins = fa(faCoins);
export const Compass = fa(faCompassRegular);
export const ExternalLink = fa(faArrowUpRightFromSquare);
export const Eye = fa(faEyeRegular);
export const Flame = fa(faFire);
export const FolderHeart = fa(faFolderRegular);
export const FolderKanban = fa(faFolderOpenRegular);
export const FolderPlus = fa(faFolderPlus);
export const Globe = fa(faGlobe);
export const Globe2 = Globe;
export const HandHeart = fa(faHandshakeRegular);
export const Hash = fa(faHashtag);
export const Heart = fa(faHeartRegular);
export const HeartFilled = fa(faHeart);
export const House = fa(faHouseRegular);
export const HouseFilled = fa(faHouse);
export const UserFilled = fa(faUser);
export const Send = fa(faPaperPlaneRegular);
export const FolderFilled = fa(faFolder);
export const FolderOutline = fa(faFolderRegular);
export const ImagesFilled = fa(faImages);
export const ImagesOutline = fa(faImagesRegular);
export const CommentsFilled = fa(faComments);
export const CommentsOutline = fa(faCommentsRegular);
export const BuildingFilled = fa(faBuilding);
export const BuildingOutline = fa(faBuildingRegular);
export const HandshakeFilled = fa(faHandshake);
export const HandshakeOutline = fa(faHandshakeRegular);
export const LightbulbFilled = fa(faLightbulb);
export const LightbulbOutline = fa(faLightbulbRegular);
export const SquarePlusOutline = fa(faSquarePlusRegular);
export const ImagePlus = fa(faImageRegular);
export const Images = fa(faImagesRegular);
export const InfoIcon = fa(faCircleInfo);
export const LayoutGrid = fa(faTableCellsLarge);
export const Link2 = fa(faLink);
export const Loader2 = fa(faCircleNotch);
export const Loader2Icon = Loader2;
export const Lock = fa(faLock);
export const LogOut = fa(faRightFromBracket);
export const Mail = fa(faEnvelopeRegular);
export const MapPin = fa(faLocationDot);
export const Megaphone = fa(faBullhorn);
export const Menu = fa(faBars);
export const MessageCircle = fa(faCommentRegular);
export const MessageSquare = fa(faCommentRegular);
export const MessageSquareHeart = fa(faCommentDots);
export const MessagesSquare = fa(faCommentsRegular);
export const Minus = fa(faMinus);
export const Monitor = fa(faDesktop);
export const Moon = fa(faMoonRegular);
export const MoreHorizontal = fa(faEllipsis);
export const OctagonXIcon = fa(faCircleXmarkRegular);
export const Palette = fa(faPalette);
export const PenLine = fa(faPen);
export const PenSquare = fa(faPenToSquareRegular);
export const Pencil = fa(faPen);
export const Play = fa(faPlay);
export const Plus = fa(faPlus);
export const Reply = fa(faReply);
export const RotateCw = fa(faRotateRight);
export const ScrollText = fa(faScroll);
export const Search = fa(faMagnifyingGlass);
export const SearchIcon = Search;
export const Settings = fa(faGear);
export const Share2 = fa(faShareRegular);
export const ShareNodes = fa(faShareNodes);
export const Shield = fa(faShield);
export const ShieldAlert = fa(faShieldHalved);
export const ShieldCheck = fa(faUserShield);
export const Sparkles = fa(faWandMagicSparkles);
export const Store = fa(faStore);
export const Sun = fa(faSunRegular);
export const Trash2 = fa(faTrashCanRegular);
export const TriangleAlert = fa(faTriangleExclamation);
export const TriangleAlertIcon = TriangleAlert;
export const Trophy = fa(faTrophy);
export const Upload = fa(faUpload);
export const UserMinus = fa(faUserMinus);
export const UserPlus = fa(faUserPlus);
export const UserRound = fa(faUserRegular);
export const Users = fa(faUserGroup);
export const X = fa(faXmark);
export const XIcon = X;

export const Banknote = fa(faMoneyBill);
export const BookMarked = fa(faBook);
export const CheckCircle2 = fa(faCircleCheckRegular);
export const CircleHelp = fa(faCircleQuestionRegular);
export const Code2 = fa(faCode);
export const Frame = fa(faImageRegular);
export const GraduationCap = fa(faGraduationCap);
export const Hammer = fa(faHammer);
export const HandCoins = fa(faHandHoldingDollar);
export const Handshake = fa(faHandshakeRegular);
export const Landmark = fa(faLandmark);
export const Lightbulb = fa(faLightbulbRegular);
export const PenTool = fa(faPenNib);
export const Rocket = fa(faRocket);
export const School = fa(faSchool);
export const Wrench = fa(faWrench);

// Solid comment bubble, for counts shown on dense cards.
export const CommentSolid = fa(faComment);

// Social platforms (profile links).
export const InstagramIcon = fa(faInstagram);
export const XBrandIcon = fa(faXTwitter);
export const DiscordIcon = fa(faDiscord);

/** Google's "G" mark in its brand colours, as Google's sign-in guidelines require. */
export function GoogleIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 48 48" width="1em" height="1em" aria-hidden data-icon="google" {...props}>
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
      <path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
    </svg>
  );
}
export const LinkedinIcon = fa(faLinkedin);
export const YoutubeIcon = fa(faYoutube);
export const DribbbleIcon = fa(faDribbble);
export const GithubIcon = fa(faGithub);
export const BehanceIcon = fa(faBehance);
