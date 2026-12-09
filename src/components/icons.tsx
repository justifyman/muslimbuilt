import type { IconDefinition } from "@fortawesome/fontawesome-common-types";
import {
  faInstagram,
  faXTwitter,
  faLinkedin,
  faYoutube,
  faDribbble,
  faGithub,
  faBehance,
} from "@fortawesome/free-brands-svg-icons";
import type { SVGProps } from "react";

/**
 * The interface icons are Hugeicons (stroke rounded, 1.5px on a 24px grid), the set Peerlist uses,
 * copied in as plain inline SVG from the MIT-licensed free set (https://hugeicons.com), so they work
 * in server components and size with Tailwind classes (`size-4`, …) like any other element.
 * Width/height default to 1em through attributes, which any class overrides. The "Filled" variants
 * are the same outline with its shape filled in, for on states (saved, upvoted, liked).
 * Brand marks (profile links) still come from Font Awesome's brand set.
 */
export type IconProps = SVGProps<SVGSVGElement>;
export type Icon = (props: IconProps) => React.JSX.Element;

function hi(name: string, body: React.ReactNode): Icon {
  function HugeIcon(props: IconProps) {
    return (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="1em" height="1em" aria-hidden="true" focusable="false" data-icon={name} {...props}>
        {body}
      </svg>
    );
  }
  HugeIcon.displayName = `Icon(${name})`;
  return HugeIcon;
}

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

// The drawings, one per Hugeicons glyph.
const add_square = <><path fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 3c4.243 0 6.364 0 7.682 1.318S21 7.758 21 12s0 6.364-1.318 7.682S16.242 21 12 21s-6.364 0-7.682-1.318S3 16.242 3 12s0-6.364 1.318-7.682S7.758 3 12 3m0 5v4m0 0v4m0-4h4m-4 0H8" /></>;
const agreement_02 = <><g fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth={1.5}><path strokeLinejoin="round" d="M22 6.75h-2.789c-.601 0-.902 0-1.185-.086s-.534-.252-1.034-.586c-.75-.5-1.606-1.07-2.031-1.2c-.425-.128-.876-.128-1.778-.128c-1.226 0-2.016 0-2.568.228c-.55.229-.984.662-1.852 1.53L8 7.27c-.195.196-.293.294-.353.39a1 1 0 0 0 .062 1.149c.07.089.178.176.393.349c.796.64 1.943.576 2.664-.149L12 7.768h1l6 6.036a1.43 1.43 0 0 1 0 2.011a1.41 1.41 0 0 1-2 0l-.5-.502m-3-3.018l3 3.018m0 0a1.43 1.43 0 0 1 0 2.011a1.41 1.41 0 0 1-2 0l-1-1.006m0 0a1.43 1.43 0 0 1 0 2.012a1.41 1.41 0 0 1-2 0L10 16.821m3.5-.503l-2-2m-2 2l.5.503m0 0a1.43 1.43 0 0 1 0 2.012a1.41 1.41 0 0 1-2 0l-2.824-2.882c-.58-.592-.87-.889-1.242-1.045c-.371-.156-.786-.156-1.615-.156H2" /><path d="M22 14.75h-2.5m-11-8H2" /></g></>;
const alert_02 = <><g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}><path d="M13.925 21h-3.85c-4.63 0-6.945 0-7.799-1.506c-.853-1.506.331-3.503 2.7-7.495L6.9 8.753C9.176 4.918 10.313 3 12 3s2.824 1.918 5.1 5.753L19.023 12c2.369 3.992 3.553 5.989 2.7 7.495C20.87 21 18.555 21 13.924 21M12 9v4" /><path d="M12.125 16.75H12m.25 0a.25.25 0 1 1-.5 0a.25.25 0 0 1 .5 0" /></g></>;
const arrow_down_01 = <><path fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M18 9s-4.419 6-6 6s-6-6-6-6" /></>;
const arrow_down_02 = <><path fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 18.502v-13.5m6 8s-4.419 6-6 6s-6-6-6-6" /></>;
const arrow_down_big = <><path fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15.544 12.5H15v-6c0-.932 0-1.398-.152-1.765a2 2 0 0 0-1.083-1.083C13.398 3.5 12.932 3.5 12 3.5s-1.398 0-1.765.152a2 2 0 0 0-1.083 1.083C9 5.102 9 5.568 9 6.5v6h-.544c-2.083 0-3.124 0-3.398.6s.44 1.318 1.867 2.754l3.544 3.563c.718.722 1.077 1.083 1.531 1.083s.813-.36 1.531-1.083l3.544-3.563c1.428-1.436 2.141-2.153 1.867-2.754c-.274-.6-1.315-.6-3.398-.6" /></>;
const arrow_left_01 = <><path fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 6s-6 4.419-6 6s6 6 6 6" /></>;
const arrow_left_02 = <><path fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5.5 12.002H19m-8 6s-6-4.419-6-6s6-6 6-6" /></>;
const arrow_right_01 = <><path fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 6s6 4.419 6 6s-6 6-6 6" /></>;
const arrow_right_02 = <><path fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M18.5 12H5m8 6s6-4.419 6-6s-6-6-6-6" /></>;
const arrow_turn_backward = <><g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}><path d="M11 6h4.5a4.5 4.5 0 1 1 0 9H4" /><path d="M7 12s-3 2.21-3 3s3 3 3 3" /></g></>;
const arrow_up_01 = <><path fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M18 15s-4.42-6-6-6s-6 6-6 6" /></>;
const arrow_up_02 = <><path fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 5.5V19m6-8s-4.419-6-6-6s-6 6-6 6" /></>;
const arrow_up_big = <><path fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15.544 11.5H15v6c0 .932 0 1.398-.152 1.765a2 2 0 0 1-1.083 1.083c-.367.152-.833.152-1.765.152s-1.398 0-1.765-.152a2 2 0 0 1-1.083-1.083C9 18.898 9 18.432 9 17.5v-6h-.544c-2.083 0-3.124 0-3.398-.6s.44-1.318 1.867-2.754l3.544-3.563C11.187 3.86 11.546 3.5 12 3.5s.813.36 1.531 1.083l3.544 3.563c1.428 1.436 2.141 2.153 1.867 2.754c-.274.6-1.315.6-3.398.6" /></>;
const arrow_up_big_f = <><path fill="currentColor" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15.544 11.5H15v6c0 .932 0 1.398-.152 1.765a2 2 0 0 1-1.083 1.083c-.367.152-.833.152-1.765.152s-1.398 0-1.765-.152a2 2 0 0 1-1.083-1.083C9 18.898 9 18.432 9 17.5v-6h-.544c-2.083 0-3.124 0-3.398-.6s.44-1.318 1.867-2.754l3.544-3.563C11.187 3.86 11.546 3.5 12 3.5s.813.36 1.531 1.083l3.544 3.563c1.428 1.436 2.141 2.153 1.867 2.754c-.274.6-1.315.6-3.398.6" /></>;
const arrow_up_right_01 = <><path fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 6.65s6.938-.542 7.915.435S17.35 15 17.35 15m-.85-7.5l-10 10" /></>;
const at = <><path fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth={1.5} d="M15.6 8.4v4.5a2.7 2.7 0 1 0 5.4 0V12a9 9 0 1 0-3.6 7.2M15.6 12a3.6 3.6 0 1 1-7.2 0a3.6 3.6 0 0 1 7.2 0Z" /></>;
const bank = <><g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}><path d="M12.125 5.75H12m.25 0a.25.25 0 1 1-.5 0a.25.25 0 0 1 .5 0M9 9v10m-4 0V9m14 0v10m-4 0V9" /><path d="M2.648 9h18.704a.658.658 0 0 0 .353-1.205l-6.435-4.23C13.683 2.522 12.89 2 12 2s-1.683.522-3.27 1.565l-6.435 4.23A.657.657 0 0 0 2.648 9m17.704 10.586l.688.707c.706.726 1.06 1.09.935 1.398c-.124.309-.624.309-1.623.309H3.648c-1 0-1.5 0-1.623-.309c-.125-.308.229-.672.935-1.398l.688-.707c.281-.29.422-.434.6-.51c.18-.076.378-.076.776-.076h13.952c.398 0 .597 0 .775.076c.18.076.32.22.6.51" /></g></>;
const book_02 = <><g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}><path d="M15.5 7h-7m3.999 4h-4M20 22H6a2 2 0 0 1-2-2m0 0a2 2 0 0 1 2-2h14V6c0-1.886 0-2.828-.586-3.414S17.886 2 16 2h-6c-2.828 0-4.243 0-5.121.879C4 3.757 4 5.172 4 8z" /><path d="M19.5 18s-1 .763-1 2s1 2 1 2" /></g></>;
const bookmark_02 = <><path fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4.5 18.212V8.235c0-2.703 0-4.055.824-4.895s2.15-.84 4.801-.84h3.75c2.652 0 3.977 0 4.801.84s.824 2.192.824 4.895v9.977c0 1.915 0 2.873-.601 3.196c-.602.322-1.376-.22-2.924-1.306l-1.85-1.297c-1.029-.72-1.543-1.081-2.125-1.081s-1.096.36-2.124 1.081l-1.851 1.297C6.477 21.187 5.703 21.73 5.1 21.408c-.601-.323-.601-1.28-.601-3.196M10 7h4" /></>;
const bookmark_02_f = <><path fill="currentColor" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4.5 18.212V8.235c0-2.703 0-4.055.824-4.895s2.15-.84 4.801-.84h3.75c2.652 0 3.977 0 4.801.84s.824 2.192.824 4.895v9.977c0 1.915 0 2.873-.601 3.196c-.602.322-1.376-.22-2.924-1.306l-1.85-1.297c-1.029-.72-1.543-1.081-2.125-1.081s-1.096.36-2.124 1.081l-1.851 1.297C6.477 21.187 5.703 21.73 5.1 21.408c-.601-.323-.601-1.28-.601-3.196M10 7h4" /></>;
const briefcase_01 = <><g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}><path d="M2.001 8.5L2 13.997c-.001 3.3-.002 4.951 1.023 5.977S5.698 21 9 21h6c3.3 0 4.949 0 5.974-1.025S22 17.3 22 14.001l.001-5.501m-13.502-2c0-1.404 0-2.107.337-2.611a2 2 0 0 1 .551-.552C9.892 3 10.594 3 12 3c1.404 0 2.106 0 2.61.337a2 2 0 0 1 .553.552c.337.504.337 1.207.337 2.611" /><path d="M3.999 6.5h15.999a2 2 0 0 1 2 2a4 4 0 0 1-4 4H5.999a4 4 0 0 1-4-4a2 2 0 0 1 2-2m6 6v1c0 .465 0 .697.05.888a1.5 1.5 0 0 0 1.061 1.06c.191.052.424.052.889.052s.697 0 .888-.051a1.5 1.5 0 0 0 1.06-1.06c.052-.191.052-.424.052-.889v-1" /></g></>;
const bubble_chat = <><g fill="none" stroke="currentColor" strokeLinejoin="round" strokeWidth={1.5}><path strokeLinecap="square" d="M12 21.5A9.5 9.5 0 1 0 2.5 12c0 1.338.164 2.56.619 3.695c.699 1.742.563 3.23-.619 4.805c1.361.664 3.368.642 4.5-.427a9.44 9.44 0 0 0 5 1.427Z" /><path strokeLinecap="round" d="M12.2 12H12m-4.3 0h-.2m9.2 0h-.2m-4.1 0a.4.4 0 1 1-.8 0a.4.4 0 0 1 .8 0m-4.5 0a.4.4 0 1 1-.8 0a.4.4 0 0 1 .8 0m9 0a.4.4 0 1 1-.8 0a.4.4 0 0 1 .8 0" /></g></>;
const bubble_chat_add = <><g fill="none" stroke="currentColor" strokeLinejoin="round" strokeWidth={1.5}><path strokeLinecap="square" d="M12 21.5A9.5 9.5 0 1 0 2.5 12c0 1.338.164 2.56.619 3.695c.699 1.742.563 3.23-.619 4.805c1.361.664 3.368.642 4.5-.427a9.44 9.44 0 0 0 5 1.427Z" /><path strokeLinecap="round" d="M15.5 12h-7M12 8.5v7" /></g></>;
const bubble_chat_f = <><g fill="currentColor" stroke="currentColor" strokeLinejoin="round" strokeWidth={1.5}><path strokeLinecap="square" d="M12 21.5A9.5 9.5 0 1 0 2.5 12c0 1.338.164 2.56.619 3.695c.699 1.742.563 3.23-.619 4.805c1.361.664 3.368.642 4.5-.427a9.44 9.44 0 0 0 5 1.427Z" /><path strokeLinecap="round" d="M12.2 12H12m-4.3 0h-.2m9.2 0h-.2m-4.1 0a.4.4 0 1 1-.8 0a.4.4 0 0 1 .8 0m-4.5 0a.4.4 0 1 1-.8 0a.4.4 0 0 1 .8 0m9 0a.4.4 0 1 1-.8 0a.4.4 0 0 1 .8 0" /></g></>;
const bubble_chat_favourite = <><g fill="none" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="square" strokeLinejoin="round" d="M12 21.5A9.5 9.5 0 1 0 2.5 12c0 1.338.164 2.56.619 3.695c.699 1.742.563 3.23-.619 4.805c1.361.664 3.368.642 4.5-.427a9.44 9.44 0 0 0 5 1.427Z" /><path strokeLinecap="round" d="M9.015 9.387c1.073-.64 2.009-.382 2.571.028c.23.169.346.253.414.253s.183-.084.414-.253c.562-.41 1.498-.668 2.571-.028c1.408.84 1.726 3.609-1.52 5.945c-.62.445-.929.668-1.465.668s-.846-.223-1.464-.668c-3.247-2.336-2.929-5.106-1.521-5.945Z" /></g></>;
const building_03 = <><g fill="none" stroke="currentColor" strokeWidth={1.5}><path strokeLinejoin="round" d="m16 10l2.15.645c1.373.412 2.06.618 2.455 1.15c.395.53.395 1.248.395 2.681V22" /><path strokeLinecap="round" strokeLinejoin="round" d="M8 9h3m-3 4h3" /><path strokeLinejoin="round" d="M12 22v-3c0-.943 0-1.414-.293-1.707S10.943 17 10 17H9c-.943 0-1.414 0-1.707.293S7 18.057 7 19v3" /><path strokeLinecap="round" d="M2 22h20" /><path strokeLinecap="round" strokeLinejoin="round" d="M3 22V6.717c0-2.51 0-3.766.791-4.389s1.956-.284 4.287.392l5 1.451c1.406.408 2.109.612 2.515 1.169C16 5.896 16 6.653 16 8.169V22" /></g></>;
const bulb = <><path fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17.292 16a8 8 0 1 0-10.583 0M12 11v5m-3.5 3h7M10 22h4" /></>;
const calendar_03 = <><g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}><path d="M16 2v4M8 2v4m5-2h-2C7.229 4 5.343 4 4.172 5.172S3 8.229 3 12v2c0 3.771 0 5.657 1.172 6.828S7.229 22 11 22h2c3.771 0 5.657 0 6.828-1.172S21 17.771 21 14v-2c0-3.771 0-5.657-1.172-6.828S16.771 4 13 4M3 10h18" /><path d="M12.126 14H12m.125 4H12m-4.376-4H7.5m.125 4H7.5m9.125-4H16.5m-4.25 0a.25.25 0 1 1-.5 0a.25.25 0 0 1 .5 0m0 4a.25.25 0 1 1-.5 0a.25.25 0 0 1 .5 0m-4.5-4a.25.25 0 1 1-.5 0a.25.25 0 0 1 .5 0m0 4a.25.25 0 1 1-.5 0a.25.25 0 0 1 .5 0m9-4a.25.25 0 1 1-.5 0a.25.25 0 0 1 .5 0" /></g></>;
const cancel_01 = <><path fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 19L5 5.001M19 5L5 18.999" /></>;
const cancel_circle = <><path fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12s4.477 10 10 10s10-4.477 10-10m-7 3l-3-3m0 0L9 9m3 3l-3 3m3-3l3-3" /></>;
const champion = <><g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}><path d="M13 17c-.003 1.861.863 2.857 1.79 3.792a.708.708 0 0 1-.5 1.209H9.703a.708.708 0 0 1-.5-1.21c.926-.934 1.793-1.93 1.796-3.791m7.068-13h1.5c1.104 0 2.025.895 1.925 1.995C21.255 8.603 20.19 12.357 16 13.5M5.933 4h-1.5c-1.104 0-2.025.895-1.925 1.995C2.745 8.603 3.81 12.357 8 13.5" /><path d="M17.995 4.02C17.62 9.255 16.015 17 12.088 17h-.256C7.975 17 6.375 9.27 6.004 4.019c-.078-1.11.836-2.02 1.965-2.02h8.063c1.129 0 2.042.91 1.963 2.021" /></g></>;
const charity = <><g fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth={1.5}><path strokeLinejoin="round" d="M7 19h10m2-3c.777.023 1.24.11 1.56.431c.44.44.44 1.148.44 2.565c0 1.416 0 2.124-.44 2.564c-.439.44-1.146.44-2.56.44H6c-1.414 0-2.121 0-2.56-.44S3 20.412 3 18.996s0-2.125.44-2.565c.32-.32.783-.408 1.56-.431" /><path d="M14.315 19a3.39 3.39 0 0 0 1.185-2.571C15.5 14.535 13.933 13 12 13s-3.5 1.535-3.5 3.429A3.39 3.39 0 0 0 9.685 19" /><path strokeLinejoin="round" d="M20 10h-2.395c-.294 0-.584-.066-.847-.194l-2.042-.988a1.95 1.95 0 0 0-.848-.193h-1.042C11.818 8.625 11 7.834 11 6.858c0-.04.027-.074.066-.085l2.541-.702a1.95 1.95 0 0 1 1.368.123l2.183 1.056M11 7.5L6.407 8.911a1.985 1.985 0 0 1-2.204-.753c-.369-.51-.219-1.242.319-1.552l7.515-4.337a2 2 0 0 1 1.568-.187L20 3.98" /></g></>;
const checkmark_badge_01 = <><g fill="none" stroke="currentColor" strokeWidth={1.5}><path d="M18.99 19H19m-.01 0c-.622.617-1.75.464-2.542.464c-.972 0-1.44.19-2.133.883C13.725 20.937 12.934 22 12 22s-1.725-1.063-2.315-1.653c-.694-.693-1.162-.883-2.133-.883c-.791 0-1.92.154-2.543-.464c-.627-.622-.473-1.756-.473-2.552c0-1.007-.22-1.47-.937-2.186C2.533 13.196 2 12.662 2 12s.533-1.196 1.6-2.262c.64-.64.936-1.274.936-2.186c0-.791-.154-1.92.464-2.543c.622-.627 1.756-.473 2.552-.473c.912 0 1.546-.297 2.186-.937C10.804 2.533 11.338 2 12 2s1.196.533 2.262 1.6c.64.64 1.274.936 2.186.936c.791 0 1.92-.154 2.543.464c.627.622.473 1.756.473 2.552c0 1.007.22 1.47.937 2.186C21.467 10.804 22 11.338 22 12s-.533 1.196-1.6 2.262c-.716.717-.936 1.18-.936 2.186c0 .796.154 1.93-.473 2.552Z" /><path strokeLinecap="round" strokeLinejoin="round" d="M9 12.893s1.2.652 1.8 1.607c0 0 1.8-3.75 4.2-5" /></g></>;
const checkmark_circle_02 = <><g fill="none" stroke="currentColor" strokeWidth={1.5}><path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12s4.477 10 10 10s10-4.477 10-10Z" /><path strokeLinecap="round" strokeLinejoin="round" d="m8 12.5l2.5 2.5L16 9" /></g></>;
const clock_01 = <><g fill="none" stroke="currentColor" strokeWidth={1.5}><circle cx="12" cy="12" r="10" /><path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l2 2" /></g></>;
const coins_01 = <><g fill="none" stroke="currentColor" strokeWidth={1.5}><ellipse cx="15.5" cy="11" rx="6.5" ry="2" /><path d="M22 15.5c0 1.105-2.91 2-6.5 2s-6.5-.895-6.5-2" /><path d="M22 11v8.8c0 1.215-2.91 2.2-6.5 2.2S9 21.015 9 19.8V11" /><ellipse cx="8.5" cy="4" rx="6.5" ry="2" /><path strokeLinecap="round" d="M6 11c-1.892-.23-3.63-.825-4-2m4 7c-1.892-.23-3.63-.825-4-2" /><path strokeLinecap="round" d="M6 21c-1.892-.23-3.63-.826-4-2V4m13 2V4" /></g></>;
const compass_01 = <><g fill="none" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M10 10L5 22m9-12l5 12M12 4V2" /><circle cx="12" cy="7" r="3" /><path strokeLinecap="round" d="M3 13c1.99 3.024 5.28 5 9 5s7.01-1.976 9-5" /><path strokeLinecap="round" strokeLinejoin="round" d="M12 17v2" /></g></>;
const crane_tower = <><path fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10 21.5V4.25c0-.512 0-.768-.077-.973a1.2 1.2 0 0 0-.7-.7C9.018 2.5 8.763 2.5 8.25 2.5s-.768 0-.973.077a1.2 1.2 0 0 0-.7.7c-.077.205-.077.46-.077.973V21.5zM20.6 6.343L10 4.5v4h10.414c.08 0 .12 0 .154-.002a1 1 0 0 0 .93-.93c.002-.034.002-.074.002-.154c0-.069 0-.103-.002-.133a1 1 0 0 0-.768-.913c-.029-.007-.063-.013-.13-.025M3.736 8.5H6.5v-4L3.183 6.158a2 2 0 0 0-.243.132a1 1 0 0 0-.431.698c-.009.065-.009.135-.009.276c0 .22 0 .329.017.42a1 1 0 0 0 .799.799c.091.017.2.017.42.017m16.764 8a2 2 0 1 1-2-2v-6m-14 13H12" /></>;
const dashboard_square_02 = <><path fill="none" stroke="currentColor" strokeLinejoin="round" strokeWidth={1.5} d="M10.5 8.75v-2c0-1.644 0-2.466-.454-3.019a2 2 0 0 0-.277-.277C9.216 3 8.394 3 6.75 3s-2.466 0-3.019.454a2 2 0 0 0-.277.277C3 4.284 3 5.106 3 6.75v2c0 1.644 0 2.466.454 3.019q.125.152.277.277c.553.454 1.375.454 3.019.454s2.466 0 3.019-.454q.152-.125.277-.277c.454-.553.454-1.375.454-3.019ZM7.75 15.5h-2c-.698 0-1.047 0-1.33.086a2 2 0 0 0-1.334 1.333C3 17.203 3 17.552 3 18.25s0 1.047.086 1.33a2 2 0 0 0 1.333 1.334C4.703 21 5.052 21 5.75 21h2c.698 0 1.047 0 1.33-.086a2 2 0 0 0 1.334-1.333c.086-.284.086-.633.086-1.331s0-1.047-.086-1.33a2 2 0 0 0-1.333-1.334c-.284-.086-.633-.086-1.331-.086ZM21 17.25v-2c0-1.644 0-2.466-.454-3.019a2 2 0 0 0-.277-.277c-.553-.454-1.375-.454-3.019-.454s-2.466 0-3.019.454a2 2 0 0 0-.277.277c-.454.553-.454 1.375-.454 3.019v2c0 1.644 0 2.466.454 3.019q.125.152.277.277c.553.454 1.375.454 3.019.454s2.466 0 3.019-.454q.152-.125.277-.277C21 19.716 21 18.894 21 17.25ZM18.25 3h-2c-.698 0-1.047 0-1.33.086a2 2 0 0 0-1.334 1.333c-.086.284-.086.633-.086 1.331s0 1.047.086 1.33a2 2 0 0 0 1.333 1.334c.284.086.633.086 1.331.086h2c.698 0 1.047 0 1.33-.086a2 2 0 0 0 1.334-1.333C21 6.797 21 6.448 21 5.75s0-1.047-.086-1.33a2 2 0 0 0-1.333-1.334C19.297 3 18.948 3 18.25 3Z" /></>;
const dashboard_square_add = <><path fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17.25 3v7.5M21 6.75h-7.5m.19 12.707c-.19-.46-.19-1.042-.19-2.207s0-1.747.19-2.207a2.5 2.5 0 0 1 1.353-1.353c.46-.19 1.042-.19 2.207-.19s1.747 0 2.207.19a2.5 2.5 0 0 1 1.353 1.353c.19.46.19 1.042.19 2.207s0 1.747-.19 2.207a2.5 2.5 0 0 1-1.353 1.353c-.46.19-1.042.19-2.207.19s-1.747 0-2.207-.19a2.5 2.5 0 0 1-1.353-1.353m-10.5 0C3 18.997 3 18.415 3 17.25s0-1.747.19-2.207a2.5 2.5 0 0 1 1.353-1.353c.46-.19 1.042-.19 2.207-.19s1.747 0 2.207.19a2.5 2.5 0 0 1 1.353 1.353c.19.46.19 1.042.19 2.207s0 1.747-.19 2.207a2.5 2.5 0 0 1-1.353 1.353c-.46.19-1.042.19-2.207.19s-1.747 0-2.207-.19a2.5 2.5 0 0 1-1.353-1.353m0-10.5C3 8.497 3 7.915 3 6.75s0-1.747.19-2.207A2.5 2.5 0 0 1 4.543 3.19C5.003 3 5.585 3 6.75 3s1.747 0 2.207.19a2.5 2.5 0 0 1 1.353 1.353c.19.46.19 1.042.19 2.207s0 1.747-.19 2.207a2.5 2.5 0 0 1-1.353 1.353c-.46.19-1.042.19-2.207.19s-1.747 0-2.207-.19A2.5 2.5 0 0 1 3.19 8.957" /></>;
const delete_02 = <><path fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M18.852 16.374L19.5 6h-15l.648 10.374c.167 2.666.25 3.999 1.116 4.813S8.466 22 11.137 22h1.726c2.671 0 4.007 0 4.873-.814c.866-.813.949-2.146 1.116-4.812M16 6h5m-5 0l-.622-1.66c-.377-1.005-.566-1.508-.938-1.837a2 2 0 0 0-.39-.27C13.61 2 13.074 2 12 2s-1.61 0-2.05.233a2 2 0 0 0-.39.27c-.372.33-.56.832-.938 1.838L8 6m8 0H8M3 6h5m1.5 5v6m5-6v6" /></>;
const favourite = <><path fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M2 8.694c0 4.34 5.59 9.164 8.41 11.274c.95.71 2.23.71 3.18 0C16.41 17.858 22 13.035 22 8.694C22 5.826 19.895 3.5 17 3.5c-1.5 0-3 .5-5 2.5c-2-2-3.5-2.5-5-2.5c-2.895 0-5 2.326-5 5.194" /></>;
const favourite_f = <><path fill="currentColor" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M2 8.694c0 4.34 5.59 9.164 8.41 11.274c.95.71 2.23.71 3.18 0C16.41 17.858 22 13.035 22 8.694C22 5.826 19.895 3.5 17 3.5c-1.5 0-3 .5-5 2.5c-2-2-3.5-2.5-5-2.5c-2.895 0-5 2.326-5 5.194" /></>;
const filter_horizontal = <><g fill="none" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M3 7h3M3 17h6m9 0h3M15 7h6" /><path d="M6 7c0-.932 0-1.398.152-1.765a2 2 0 0 1 1.083-1.083C7.602 4 8.068 4 9 4s1.398 0 1.765.152a2 2 0 0 1 1.083 1.083C12 5.602 12 6.068 12 7s0 1.398-.152 1.765a2 2 0 0 1-1.083 1.083C10.398 10 9.932 10 9 10s-1.398 0-1.765-.152a2 2 0 0 1-1.083-1.083C6 8.398 6 7.932 6 7Zm6 10c0-.932 0-1.398.152-1.765a2 2 0 0 1 1.083-1.083C13.602 14 14.068 14 15 14s1.398 0 1.765.152a2 2 0 0 1 1.083 1.083C18 15.602 18 16.068 18 17s0 1.398-.152 1.765a2 2 0 0 1-1.083 1.083C16.398 20 15.932 20 15 20s-1.398 0-1.765-.152a2 2 0 0 1-1.083-1.083C12 18.398 12 17.932 12 17Z" /></g></>;
const fire = <><path fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13.856 22c12.222-3 5.378-15-2.933-20c-.978 3.5-2.445 4.5-5.378 8c-3.884 4.634-1.955 10 3.422 12c-.815-1-2.917-3.1-1.467-6c.5-1 1.5-2 1-4c.978.5 3 1 3.5 3.5c.815-1 1.66-3.1.878-5.5c6.122 4.5 3.622 9 .978 12" /></>;
const fire_03 = <><g fill="none" stroke="currentColor" strokeLinejoin="round" strokeWidth={1.5}><path d="M12 21.5a8 8 0 0 0 8-8c0-2.96-1.609-6.893-4-9.165l-2 2.664l-3.5-4.5C7 5 4 9.595 4 13.501a8 8 0 0 0 8 8Z" /><path d="M12 18.5c2.21 0 4-2.016 4-4.5a4.9 4.9 0 0 0-.5-2.181l-2 1.68l-3-4c-1 1-2.5 2.612-2.5 4.5c0 2.485 1.79 4.5 4 4.5Z" /></g></>;
const folder_01 = <><path fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13.666 6.494H16c2.828 0 4.243 0 5.121.88c.879.878.879 2.292.879 5.12V14.5c0 2.828 0 4.243-.879 5.121c-.878.879-2.293.879-5.121.879H8c-2.828 0-4.243 0-5.121-.879C2 18.743 2 17.328 2 14.5V8.992c0-2.338 0-3.507.616-4.313a3 3 0 0 1 .563-.563C3.985 3.5 5.154 3.5 7.492 3.5c.674 0 1.012 0 1.322.104q.125.043.245.101c.293.145.533.382 1.012.857l.777.772c.577.573.866.859 1.232 1.01c.366.15.772.15 1.586.15" /></>;
const folder_add = <><path fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 20H8c-2.828 0-4.243 0-5.121-.879C2 18.243 2 16.828 2 14V8.492c0-2.338 0-3.507.616-4.313a3 3 0 0 1 .563-.563C3.985 3 5.154 3 7.492 3c.674 0 1.012 0 1.322.104q.125.043.245.101c.293.145.533.382 1.012.857l.777.772c.577.573.866.859 1.232 1.01c.366.15.772.15 1.586.15H16c2.828 0 4.243 0 5.121.88c.879.878.879 2.292.879 5.12v.506M19 15v6m3-3h-6" /></>;
const folder_favourite = <><g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}><path d="M11.5 20H8c-2.828 0-4.243 0-5.121-.879C2 18.243 2 16.828 2 14V8.492c0-2.338 0-3.507.616-4.313a3 3 0 0 1 .563-.563C3.985 3 5.154 3 7.492 3c.674 0 1.012 0 1.322.104q.125.043.245.101c.293.145.533.382 1.012.857l.777.772c.577.573.866.859 1.232 1.01c.366.15.772.15 1.586.15H16c2.828 0 4.243 0 5.121.88c.77.768.865 1.947.877 4.126" /><path d="M14.004 16.139c0 1.787 2.235 3.773 3.362 4.642c.38.292.892.292 1.271 0C19.765 19.912 22 17.926 22 16.139C22 14.958 21.158 14 20.001 14c-.6 0-1.2.206-1.999 1.03c-.8-.824-1.4-1.03-2-1.03c-1.156 0-1.998.958-1.998 2.139" /></g></>;
const folder_library = <><g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}><path d="M15.254 5.994H16c2.828 0 4.243 0 5.121.88c.879.878.879 2.293.879 5.123s0 4.246-.879 5.124C20.243 18 18.828 18 16 18h-5c-2.828 0-4.243 0-5.121-.879C5 16.243 5 14.828 5 12V7.975c0-1.846 0-2.768.392-3.458a3 3 0 0 1 1.125-1.125C7.207 3 8.129 3 9.975 3c.4 0 .601 0 .789.05a1.5 1.5 0 0 1 .369.151c.168.098.31.239.594.52l1.414 1.403c.433.43.649.644.924.757c.274.113.579.113 1.189.113" /><path d="M2 7v8c0 2.828 0 4.243.879 5.121C3.757 21 5.172 21 8 21h11" /></g></>;
const globe_02 = <><g fill="none" stroke="currentColor" strokeWidth={1.5}><circle cx="12" cy="12" r="10" /><path strokeLinejoin="round" d="M8 12c0 6 4 10 4 10s4-4 4-10s-4-10-4-10s-4 4-4 10Z" /><path strokeLinecap="round" strokeLinejoin="round" d="M21 15H3m18-6H3" /></g></>;
const hammer_01 = <><g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}><path d="M5.018 21.482L13.5 13L11 10.5l-8.482 8.482a1.768 1.768 0 0 0 2.5 2.5" /><path d="M11.08 5.439L10.15 4.2a.75.75 0 0 1 .6-1.2H11c1.6 0 3.136.636 4.268 1.768l2.44 2.44a1 1 0 0 1 .292.706v1.172a1 1 0 0 0 .293.707l.414.414a1 1 0 0 0 .707.293h1.172a1 1 0 0 1 .707.293l.353.353a1.207 1.207 0 0 1 0 1.708l-2.792 2.792a1.207 1.207 0 0 1-1.708 0l-.353-.353a1 1 0 0 1-.293-.707v-1.172a1 1 0 0 0-.293-.707l-.5-.5a1 1 0 0 0-1.414 0L13.5 13L11 10.5a4.13 4.13 0 0 0 .08-5.061" /></g></>;
const hand_coins = <><g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}><path d="M2 12v6c0 .465 0 .698.051.888a1.5 1.5 0 0 0 1.06 1.06C3.304 20 3.536 20 4 20s.697 0 .888-.051a1.5 1.5 0 0 0 1.06-1.06C6 18.697 6 18.464 6 18v-6c0-.465 0-.697-.051-.888a1.5 1.5 0 0 0-1.06-1.06C4.696 10 4.464 10 4 10s-.697 0-.888.051a1.5 1.5 0 0 0-1.06 1.06C2 11.303 2 11.536 2 12m4-1h1.768a6 6 0 0 1 2.364.485l4.725 2.025A1.89 1.89 0 0 1 16 15.243c0 .694-.563 1.257-1.257 1.257H14.1a5.7 5.7 0 0 1-2.119-.408L10.5 15.5" /><path d="M14 16.5h6.575a1.425 1.425 0 0 1 .391 2.795l-5.22 1.492a5.53 5.53 0 0 1-2.947.026L6 19" /><circle cx="18" cy="7" r="4" /></g></>;
const hashtag = <><path fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="m14 21l4-18M6 21l4-18M5 8h16M3 16h16" /></>;
const help_circle = <><g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}><circle cx="12" cy="12" r="10" /><path d="M9.5 9.5a2.5 2.5 0 1 1 3.912 2.064C12.728 12.032 12 12.672 12 13.5m.125 3.25H12m.25 0a.25.25 0 1 1-.5 0a.25.25 0 0 1 .5 0" /></g></>;
const home_01 = <><path fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 11.99v2.51c0 3.3 0 4.95 1.025 5.975S6.7 21.5 10 21.5h4c3.3 0 4.95 0 5.975-1.025S21 17.8 21 14.5v-2.51c0-1.682 0-2.522-.356-3.25s-1.02-1.244-2.346-2.276l-2-1.555C14.233 3.303 13.2 2.5 12 2.5s-2.233.803-4.298 2.409l-2 1.555C4.375 7.496 3.712 8.012 3.356 8.74S3 10.308 3 11.99" /></>;
const hourglass = <><path fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 3h16M5.5 3v2.03A4 4 0 0 0 7.061 8.2L12 12l4.939-3.8A4 4 0 0 0 18.5 5.03V3m-13 18v-2.03a4 4 0 0 1 1.561-3.17L12 12l4.939 3.8a4 4 0 0 1 1.561 3.17V21M4 21h16" /></>;
const image_02 = <><g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}><path d="m3 16l4.47-4.47a1.81 1.81 0 0 1 2.56 0L14 15.5m1.5 1.5L14 15.5m7 .5l-2.47-2.47a1.81 1.81 0 0 0-2.56 0L14 15.5M15.5 8a.5.5 0 0 0 0-1m0 1a.5.5 0 0 1 0-1m0 1V7" /><path d="M3.698 19.747C2.5 18.345 2.5 16.23 2.5 12s0-6.345 1.198-7.747q.256-.3.555-.555C5.655 2.5 7.77 2.5 12 2.5s6.345 0 7.747 1.198q.3.256.555.555C21.5 5.655 21.5 7.77 21.5 12s0 6.345-1.198 7.747q-.256.3-.555.555C18.345 21.5 16.23 21.5 12 21.5s-6.345 0-7.747-1.198q-.3-.256-.555-.555" /></g></>;
const image_add_02 = <><g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}><path d="m3 16l4.47-4.47a1.81 1.81 0 0 1 2.56 0L14 15.5m1.5 1.5L14 15.5m7 .5l-2.47-2.47a1.81 1.81 0 0 0-2.56 0L14 15.5" /><path d="M12 2.5c-4.23 0-6.345 0-7.747 1.198q-.3.256-.555.555C2.5 5.655 2.5 7.77 2.5 12s0 6.345 1.198 7.747q.256.3.555.555C5.655 21.5 7.77 21.5 12 21.5s6.345 0 7.747-1.198q.3-.256.555-.555C21.5 18.345 21.5 16.23 21.5 12m0-6H18m0 0h-3.5M18 6V2.5M18 6v3.5" /></g></>;
const image_composition = <><g fill="none" stroke="currentColor" strokeWidth={1.5}><path d="M7.075 3.884c3.212.95 6.638.95 9.85 0c2.592-.767 3.888-1.15 4.482-.675C22 3.685 22 4.908 22 7.353v9.294c0 2.445 0 3.668-.593 4.144c-.594.476-1.89.092-4.482-.675a17.36 17.36 0 0 0-9.85 0c-2.592.767-3.888 1.15-4.482.675C2 20.315 2 19.092 2 16.647V7.353c0-2.445 0-3.668.593-4.144c.594-.476 1.89-.092 4.482.675Z" /><path d="M7 20c3.947-4.157 8.382-9.67 15-5.536" /><path strokeLinecap="round" strokeLinejoin="round" d="M9 8.5a1.5 1.5 0 1 1-3 0a1.5 1.5 0 0 1 3 0" /></g></>;
const inbox = <><g fill="none" stroke="currentColor" strokeLinejoin="round" strokeWidth={1.5}><path strokeLinecap="round" d="M2.5 12c0-4.478 0-6.718 1.391-8.109S7.521 2.5 12 2.5c4.478 0 6.718 0 8.109 1.391S21.5 7.521 21.5 12c0 4.478 0 6.718-1.391 8.109S16.479 21.5 12 21.5c-4.478 0-6.718 0-8.109-1.391S2.5 16.479 2.5 12" /><path d="M21.5 13.5h-4.926c-.842 0-1.503.704-1.875 1.447c-.403.808-1.21 1.553-2.699 1.553s-2.296-.745-2.7-1.553c-.37-.743-1.032-1.447-1.874-1.447H2.5" /></g></>;
const information_circle = <><g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}><circle cx="12" cy="12" r="10" /><path d="M12 16v-4m.125-3.75H12m.25 0a.25.25 0 1 0-.5 0a.25.25 0 0 0 .5 0" /></g></>;
const license_draft = <><g fill="none" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M19.75 11v-1c0-3.771 0-5.657-1.171-6.828S15.52 2 11.75 2h-1C6.98 2 5.093 2 3.922 3.172S2.75 6.229 2.75 10v4c0 3.771 0 5.657 1.172 6.828S6.979 22 10.75 22" /><path strokeLinecap="round" d="M7.25 7h8m-8 5h8" /><path strokeLinejoin="round" d="M13.25 20.827V22h1.174c.409 0 .614 0 .798-.076s.329-.221.618-.51l4.824-4.825c.273-.273.41-.41.482-.556c.139-.28.139-.61 0-.89c-.073-.147-.21-.283-.482-.556c-.274-.273-.41-.41-.557-.483a1 1 0 0 0-.89 0c-.147.073-.284.21-.556.483l-4.824 4.824c-.29.289-.434.434-.51.618s-.077.388-.077.798Z" /></g></>;
const link_01 = <><g fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth={1.5}><path d="m9.143 10.691l.207-.207a5.067 5.067 0 1 1 7.166 7.166l-2.866 2.866a5.067 5.067 0 1 1-7.166-7.166l.464-.464" /><path d="m17.052 11.114l.464-.464a5.067 5.067 0 1 0-7.166-7.166L7.484 6.35a5.067 5.067 0 1 0 7.166 7.166l.207-.207" /></g></>;
const link_square_02 = <><path fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M11.1 3c-3.65.007-5.56.096-6.782 1.318C3 5.636 3 7.757 3 12c0 4.242 0 6.364 1.318 7.682S7.757 21 12 21s6.363 0 7.68-1.318c1.222-1.221 1.312-3.133 1.318-6.782m-.442-9.404l-9.507 9.563m9.507-9.563c-.494-.494-3.822-.448-4.525-.438m4.525.438c.494.495.448 3.827.438 4.531" /></>;
const loading_03 = <><path fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth={1.5} d="M12 3v3m0 12v3m9-9h-3M6 12H3m15.364-6.363l-2.122 2.121m-8.484 8.484l-2.121 2.121m12.727.001l-2.122-2.122M7.758 7.758L5.637 5.637" /></>;
const location_01 = <><g fill="none" stroke="currentColor" strokeWidth={1.5}><path d="M13.618 21.367A2.37 2.37 0 0 1 12 22a2.37 2.37 0 0 1-1.617-.633C6.412 17.626 1.09 13.447 3.685 7.38C5.09 4.1 8.458 2 12.001 2s6.912 2.1 8.315 5.38c2.592 6.06-2.717 10.259-6.698 13.987Z" /><path d="M15.5 11a3.5 3.5 0 1 1-7 0a3.5 3.5 0 0 1 7 0Z" /></g></>;
const logout_03 = <><g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}><path d="M15.5 18.5c0 .464 0 .697-.026.892a3 3 0 0 1-2.582 2.582C12.697 22 12.464 22 12 22H8.5c-2.828 0-4.243 0-5.121-.879C2.5 20.243 2.5 18.828 2.5 16V8c0-2.828 0-4.243.879-5.121C4.257 2 5.672 2 8.5 2H12c.464 0 .697 0 .892.026a3 3 0 0 1 2.582 2.582c.026.195.026.428.026.892" /><path d="m3.5 3l3.789 1.894c.832.538 1.249.807 1.48 1.29C9 6.669 9 7.27 9 8.473v6.387c0 1.048 0 1.572-.183 2.014s-.52.733-1.195 1.314L3.5 21m17.713-9H13.5m5.133-3c.972.76 2.868 2.329 2.868 3c0 .673-1.896 2.242-2.868 3.002" /></g></>;
const mail_01 = <><g fill="none" stroke="currentColor" strokeLinejoin="round" strokeWidth={1.5}><path d="m2 6l6.913 3.917c2.549 1.444 3.625 1.444 6.174 0L22 6" /><path d="M2.016 13.476c.065 3.065.098 4.598 1.229 5.733c1.131 1.136 2.705 1.175 5.854 1.254c1.94.05 3.862.05 5.802 0c3.149-.079 4.723-.118 5.854-1.254c1.131-1.135 1.164-2.668 1.23-5.733c.02-.986.02-1.966 0-2.952c-.066-3.065-.099-4.598-1.23-5.733c-1.131-1.136-2.705-1.175-5.854-1.254a115 115 0 0 0-5.802 0c-3.149.079-4.723.118-5.854 1.254c-1.131 1.135-1.164 2.668-1.23 5.733a69 69 0 0 0 0 2.952Z" /></g></>;
const megaphone_01 = <><path fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 6v8H6c-.93 0-1.395 0-1.776-.102a3 3 0 0 1-2.122-2.121C2 11.395 2 10.93 2 10s0-1.395.102-1.776a3 3 0 0 1 2.122-2.122C4.605 6 5.07 6 6 6zm0 8l.965 4.823Q10 19 10 19.18v.161a1.659 1.659 0 0 1-3.281.348L5.5 14M9 6h1a6 6 0 0 0 3.6-1.2l2.147-1.61a.95.95 0 0 1 .57-.19c.408 0 .774.26.892.65C17.554 4.794 18 6.728 18 10s-.446 5.207-.791 6.35a.93.93 0 0 1-.893.65a.95.95 0 0 1-.569-.19L13.6 15.2A6 6 0 0 0 10 14H9zm12 4h1m-1.5-3.999l1-.595M20.5 14l1 .648" /></>;
const menu_01 = <><path fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 5h16M4 12h16M4 19h16" /></>;
const message_01 = <><path fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21.96 12.992c-.274 4.242-3.606 7.621-7.79 7.9c-.713.047-1.441.109-2.17.109c-1.595 0-3.049-.137-4.555-.71c0 0-1.884 1.468-3.745 1.168c-.39-.063-.585-.095-.7-.325s.008-.458.25-.916c.41-.77.672-1.544.55-2.387c-.063-.442-.296-.834-.524-1.217l-.01-.02c-.64-1.075-1.141-2.297-1.226-3.602a20 20 0 0 1 0-2.52c.274-4.243 3.606-7.622 7.79-7.9a33 33 0 0 1 4.34 0c4.184.278 7.516 3.657 7.79 7.9c.053.83.053 1.69 0 2.52M8.75 14.501h6.5m-6.5-5h3.5" /></>;
const message_multiple_01 = <><path fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M18.966 10.835c-.233 3.573-3.065 6.42-6.621 6.653c-.606.04-1.226.093-1.845.093c-1.355 0-2.591-.116-3.871-.6c0 0-1.602 1.238-3.184.985c-.331-.053-.497-.08-.594-.273c-.097-.194.006-.387.212-.771c.348-.65.571-1.302.468-2.012c-.055-.371-.252-.701-.446-1.024l-.01-.016c-.543-.907-.97-1.935-1.04-3.035a16 16 0 0 1 0-2.122c.232-3.573 3.064-6.419 6.62-6.653c1.21-.08 2.477-.08 3.69 0c3.556.234 6.388 3.08 6.62 6.653c.046.699.046 1.423 0 2.122m-8.435 9.729a5.86 5.86 0 0 0 2.95 1.02c.5.033 1.01.075 1.52.075c1.116 0 2.134-.094 3.188-.486c0 0 1.32 1.005 2.622.8c.273-.044.41-.065.49-.223c.08-.157-.006-.314-.175-.626c-.287-.527-.47-1.057-.386-1.634c.045-.302.208-.57.367-.833l.008-.013c.447-.736.799-1.572.858-2.465c.037-.568.037-1.157 0-1.725a5.8 5.8 0 0 0-.315-1.535m-13.92-.813h5.525m-5.525-4.21h2.975" /></>;
const minus_sign = <><path fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 12H4" /></>;
const money_02 = <><g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}><path d="M8 5h8c2.828 0 4.243 0 5.121.879C22 6.757 22 8.172 22 11v2c0 2.828 0 4.243-.879 5.121C20.243 19 18.828 19 16 19H8c-2.828 0-4.243 0-5.121-.879C2 17.243 2 15.828 2 13v-2c0-2.828 0-4.243.879-5.121C3.757 5 5.172 5 8 5" /><path d="M5.375 12H5.25m.25 0a.25.25 0 1 1-.5 0a.25.25 0 0 1 .5 0m13.375 0h-.125m.25 0a.25.25 0 1 1-.5 0a.25.25 0 0 1 .5 0m-4 0a3 3 0 1 1-6 0a3 3 0 0 1 6 0" /></g></>;
const more_horizontal = <><path fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6.004 12.5V12m12 .5V12m-6 .5V12m-5 .5a1 1 0 1 0-2 0a1 1 0 0 0 2 0m12 0a1 1 0 1 0-2 0a1 1 0 0 0 2 0m-6 0a1 1 0 1 0-2 0a1 1 0 0 0 2 0" /></>;
const more_vertical = <><path fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M11.997 12.5V12m0-5.5V6m0 12.5V18m1-5.5a1 1 0 1 0-2 0a1 1 0 0 0 2 0m0-6a1 1 0 1 0-2 0a1 1 0 0 0 2 0m0 12a1 1 0 1 0-2 0a1 1 0 0 0 2 0" /></>;
const mortarboard_02 = <><g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}><path d="M2 8c0 1.342 8.095 5 9.986 5s9.986-3.658 9.986-5s-8.095-5-9.986-5S2 6.658 2 8" /><path d="m5.994 11l.245 5.63c.005.113.017.226.05.334c.101.333.287.637.571.84c2.221 1.595 8.03 1.595 10.252 0c.284-.203.47-.507.57-.84a1.4 1.4 0 0 0 .05-.334l.245-5.63m2.496-1.5v7m0 0c-.792 1.446-1.142 2.221-1.497 3.5c-.078.455-.016.684.297.888c.128.083.28.112.433.112h1.52a.8.8 0 0 0 .458-.125c.291-.201.366-.422.287-.875c-.311-1.187-.709-2-1.498-3.5" /></g></>;
const new_releases = <><g fill="none" stroke="currentColor" strokeLinejoin="round" strokeWidth={1.5}><path d="M11.514 2.093c.313-.124.66-.124.972 0c1.006.401 1.203 1.944 2.39 2.03c.836.06 1.657-.636 2.496-.427c.338.084.63.3.814.6c.561.922-.163 2.277.752 3.042c.636.53 1.687.462 2.24 1.113c.233.274.347.632.317.993c-.088 1.073-1.456 1.744-1.155 2.9c.207.8 1.085 1.363 1.155 2.212a1.36 1.36 0 0 1-.317.993c-.695.818-2.197.549-2.63 1.657c-.305.778.086 1.762-.362 2.497a1.33 1.33 0 0 1-.814.601c-1.042.26-2.1-.86-3.102-.228c-.716.45-.972 1.508-1.784 1.83a1.3 1.3 0 0 1-.972 0c-.812-.322-1.068-1.38-1.784-1.83c-.99-.624-2.078.483-3.102.228a1.33 1.33 0 0 1-.814-.6c-.561-.922.163-2.277-.752-3.042c-.636-.53-1.687-.462-2.24-1.113a1.36 1.36 0 0 1-.317-.993c.07-.849.947-1.412 1.156-2.212c.297-1.144-1.069-1.843-1.156-2.9a1.36 1.36 0 0 1 .317-.993c.695-.818 2.197-.548 2.63-1.657c.305-.778-.086-1.762.362-2.497c.183-.301.475-.517.814-.601c.84-.21 1.66.488 2.496.427c1.187-.086 1.384-1.629 2.39-2.03Z" /><path strokeLinecap="round" d="M9 13.333s.875 0 1.75 1.667c0 0 2.78-4.167 5.25-5" /></g></>;
const note_01 = <><path fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16.5 2v3m-9-3v3M12 2v3m1-1.5h-2c-3.3 0-4.95 0-5.975 1.025S4 7.2 4 10.5V15c0 3.3 0 4.95 1.025 5.975S7.7 22 11 22h2c3.3 0 4.95 0 5.975-1.025S20 18.3 20 15v-4.5c0-3.3 0-4.95-1.025-5.975S16.3 3.5 13 3.5M8 15h4m-4-4h8" /></>;
const note_edit = <><path fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15.5 2v3m-9-3v3M11 2v3m8 7v-1.5c0-3.3 0-4.95-1.025-5.975S15.3 3.5 12 3.5h-2c-3.3 0-4.95 0-5.975 1.025S3 7.2 3 10.5V15c0 3.3 0 4.95 1.025 5.975S6.7 22 10 22h1m-4-7h4m-4-4h8m.737 10.653L14 22l.347-1.737c.07-.352.244-.676.499-.93l4.065-4.066a.91.91 0 0 1 1.288 0l.534.534a.91.91 0 0 1 0 1.288l-4.065 4.065a1.8 1.8 0 0 1-.931.499" /></>;
const notification_01 = <><path fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15.5 18a3.5 3.5 0 1 1-7 0m10.731 0H4.77a1.769 1.769 0 0 1-1.25-3.02l.602-.603A3 3 0 0 0 5 12.256V9.5a7 7 0 0 1 14 0v2.756a3 3 0 0 0 .879 2.121l.603.603a1.77 1.77 0 0 1-1.25 3.02" /></>;
const notification_01_f = <><path fill="currentColor" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15.5 18a3.5 3.5 0 1 1-7 0m10.731 0H4.77a1.769 1.769 0 0 1-1.25-3.02l.602-.603A3 3 0 0 0 5 12.256V9.5a7 7 0 0 1 14 0v2.756a3 3 0 0 0 .879 2.121l.603.603a1.77 1.77 0 0 1-1.25 3.02" /></>;
const package_ = <><path fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 22c-.818 0-1.6-.33-3.163-.99C4.946 19.366 3 18.543 3 17.16V7m9 15c.818 0 1.6-.33 3.163-.99C19.054 19.366 21 18.543 21 17.16V7m-9 15V11.355M8.326 9.691L5.405 8.278C3.802 7.502 3 7.114 3 6.5s.802-1.002 2.405-1.778l2.92-1.413C10.13 2.436 11.03 2 12 2s1.871.436 3.674 1.309l2.921 1.413C20.198 5.498 21 5.886 21 6.5s-.802 1.002-2.405 1.778l-2.92 1.413C13.87 10.564 12.97 11 12 11s-1.871-.436-3.674-1.309M6 12l2 1m9-9L7 9" /></>;
const paint_board = <><g fill="none" stroke="currentColor" strokeWidth={1.5}><path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12s4.477 10 10 10c.842 0 2 .116 2-1c0-.609-.317-1.079-.631-1.546c-.46-.683-.917-1.359-.369-2.454c.667-1.333 1.778-1.333 3.482-1.333c.851 0 1.851 0 3.018-.167c2.101-.3 2.5-1.592 2.5-3.5Z" /><circle cx="9.5" cy="8.5" r="1.5" /><circle cx="16.5" cy="9.5" r="1.5" /><path strokeLinecap="round" strokeLinejoin="round" d="M7.125 15H7m.25 0a.25.25 0 1 1-.5 0a.25.25 0 0 1 .5 0" /></g></>;
const pen_tool_02 = <><g fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth={1.5}><path strokeLinejoin="round" d="M16.422 7c.26-1.182 1.09-3.196.118-4.268C15.877 2 14.629 2 12.134 2h-.268c-2.495 0-3.742 0-4.406.732c-.972 1.072-.143 3.086.12 4.268m10.427 7.653l-4.22 5.705C12.977 21.453 12.573 22 12 22s-.977-.547-1.787-1.642l-4.22-5.705c-.676-.915-1.015-1.373-.992-1.86s.475-.998 1.379-2.02C7.25 9.79 7.579 8.77 7.579 7h8.843c0 1.769.327 2.789 1.198 3.773c.904 1.022 1.356 1.532 1.379 2.02c.023.487-.316.945-.992 1.86" /><path d="M13.5 14c-.441.318-.954.5-1.5.5m0 0a2.55 2.55 0 0 1-1.5-.5m1.5.5V22" /></g></>;
const pencil_edit_01 = <><g fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth={1.5}><path strokeLinejoin="round" d="m15.214 5.982l1.402-1.401a1.982 1.982 0 0 1 2.803 2.803l-1.401 1.402m-2.804-2.804L6.98 14.216c-1.045 1.046-1.568 1.568-1.924 2.205S4.342 18.561 4 20c1.438-.342 2.942-.7 3.579-1.056s1.16-.879 2.205-1.924l8.234-8.234m-2.804-2.804l2.804 2.804" /><path d="M11 20h6" /></g></>;
const pencil_edit_02 = <><g fill="none" stroke="currentColor" strokeLinejoin="round" strokeWidth={1.5}><path d="m16.425 4.605l.99-.99a2.1 2.1 0 0 1 2.97 2.97l-.99.99m-2.97-2.97l-6.66 6.66a3.96 3.96 0 0 0-1.041 1.84L8 16l2.896-.724a3.96 3.96 0 0 0 1.84-1.042l6.659-6.659m-2.97-2.97l2.97 2.97" /><path strokeLinecap="round" d="M19 13.5c0 3.288 0 4.931-.908 6.038a4 4 0 0 1-.554.554C16.43 21 14.788 21 11.5 21H11c-3.771 0-5.657 0-6.828-1.172S3 16.771 3 13v-.5c0-3.287 0-4.931.908-6.038q.25-.304.554-.554C5.57 5 7.212 5 10.5 5" /></g></>;
const play = <><path fill="none" stroke="currentColor" strokeLinejoin="round" strokeWidth={1.5} d="M18.89 12.846c-.353 1.343-2.023 2.292-5.364 4.19c-3.23 1.835-4.845 2.752-6.146 2.384a3.25 3.25 0 0 1-1.424-.841C5 17.614 5 15.743 5 12s0-5.614.956-6.579a3.25 3.25 0 0 1 1.424-.84c1.301-.37 2.916.548 6.146 2.383c3.34 1.898 5.011 2.847 5.365 4.19a3.3 3.3 0 0 1 0 1.692Z" /></>;
const plus_sign = <><path fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4v16m8-8H4" /></>;
const refresh = <><path fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20.01 2v3.132a.314.314 0 0 1-.556.201A9.98 9.98 0 0 0 12 2C6.477 2 2 6.477 2 12s4.477 10 10 10s10-4.477 10-10" /></>;
const repeat = <><path fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="m16.388 3l1.003.976c.448.436.672.654.593.839C17.906 5 17.59 5 16.955 5h-7.76C5.22 5 2 8.134 2 12c0 1.487.477 2.866 1.29 4m4.322 5l-1.003-.976c-.448-.436-.672-.654-.593-.839C6.094 19 6.41 19 7.045 19h7.76C18.78 19 22 15.866 22 12a6.84 6.84 0 0 0-1.29-4" /></>;
const rocket_01 = <><g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}><path d="m6.219 11.618l-2.907-.38c-.596-.077-.993-.654-.729-1.192C3.425 8.334 5.62 6.354 9.74 6.68m-3.521 4.937c1.055-1.764 2.353-3.614 3.52-4.937m-3.52 4.937l5.663 5.663M9.74 6.681c3.67-4.091 7.434-4.953 9.854-4.614a2.156 2.156 0 0 1 1.84 1.84c.338 2.419-.524 6.182-4.615 9.853m-4.937 3.521l.38 2.907c.077.596.654.993 1.192.729c1.712-.842 3.692-3.036 3.365-7.157m-4.937 3.521c1.764-1.055 3.614-2.353 4.937-3.52" /><path d="M17.5 8a2 2 0 1 0-4 0a2 2 0 0 0 4 0M4 22l4-4m-4-1l1.5-1.5" /></g></>;
const school = <><g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}><path d="M22 11v5c0 2.357 0 3.535-.732 4.268C20.535 21 19.357 21 17 21H7c-2.357 0-3.536 0-4.268-.732C2 19.535 2 18.357 2 16v-5c0-1.4 0-2.1.272-2.635a2.5 2.5 0 0 1 1.093-1.093C3.9 7 4.6 7 6 7l3.6-2.7C10.756 3.433 11.333 3 12 3s1.244.433 2.4 1.3L18 7c1.4 0 2.1 0 2.635.272a2.5 2.5 0 0 1 1.092 1.093C22 8.9 22 9.6 22 11" /><path d="M10 21v-3a2 2 0 1 1 4 0v3M6.5 11h-1v1h1zm0 4.5h-1v1h1zm12-4.5h-1v1h1zm0 4.5h-1v1h1zM12 12a2 2 0 1 0 0-4a2 2 0 0 0 0 4" /></g></>;
const search_01 = <><path fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="m17 17l4 4m-2-10a8 8 0 1 0-16 0a8 8 0 0 0 16 0" /></>;
const security_check = <><g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}><path d="M18.709 3.495C16.817 2.554 14.5 2 12 2s-4.816.554-6.709 1.495c-.928.462-1.392.693-1.841 1.419S3 6.342 3 7.748v3.49c0 5.683 4.542 8.842 7.173 10.196c.734.377 1.1.566 1.827.566s1.093-.189 1.827-.566C16.457 20.08 21 16.92 21 11.237V7.748c0-1.406 0-2.108-.45-2.834s-.913-.957-1.841-1.419" /><path d="M9 11.5s1.408.252 2 2c0 0 1.5-3 4-4" /></g></>;
const sent = <><g fill="none" stroke="currentColor" strokeWidth={1.5}><path d="M21.048 3.053C18.87.707 2.486 6.453 2.5 8.55c.015 2.379 6.398 3.11 8.167 3.607c1.064.299 1.349.604 1.594 1.72c1.111 5.052 1.67 7.566 2.94 7.622c2.027.09 7.972-16.158 5.847-18.447Z" /><path strokeLinecap="round" strokeLinejoin="round" d="M11.5 12.5L15 9" /></g></>;
const settings_02 = <><g fill="none" stroke="currentColor" strokeWidth={1.5}><path d="M15.5 12a3.5 3.5 0 1 1-7 0a3.5 3.5 0 0 1 7 0Z" /><path strokeLinecap="round" d="M21.011 14.097c.522-.141.783-.212.886-.346c.103-.135.103-.351.103-.784v-1.934c0-.433 0-.65-.103-.784s-.364-.205-.886-.345c-1.95-.526-3.171-2.565-2.668-4.503c.139-.533.208-.8.142-.956s-.256-.264-.635-.479l-1.725-.98c-.372-.21-.558-.316-.725-.294s-.356.21-.733.587c-1.459 1.455-3.873 1.455-5.333 0c-.377-.376-.565-.564-.732-.587c-.167-.022-.353.083-.725.295l-1.725.979c-.38.215-.57.323-.635.48c-.066.155.003.422.141.955c.503 1.938-.718 3.977-2.669 4.503c-.522.14-.783.21-.886.345S2 10.6 2 11.033v1.934c0 .433 0 .65.103.784s.364.205.886.346c1.95.526 3.171 2.565 2.668 4.502c-.139.533-.208.8-.142.956s.256.264.635.48l1.725.978c.372.212.558.317.725.295s.356-.21.733-.587c1.46-1.457 3.876-1.457 5.336 0c.377.376.565.564.732.587c.167.022.353-.083.726-.295l1.724-.979c.38-.215.57-.323.635-.48s-.003-.422-.141-.955c-.504-1.937.716-3.976 2.666-4.502Z" /></g></>;
const share_01 = <><g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}><path d="M9.396 4.5H8.354c-2.946 0-4.42 0-5.335.879c-.915.878-.915 2.293-.915 5.121v4c0 2.828 0 4.243.915 5.121c.916.879 2.389.879 5.335.879h4.207c2.946 0 4.42 0 5.334-.879c.593-.569.802-1.363.876-2.621" /><path d="M16.167 7V3.854c0-.196.165-.354.368-.354c.098 0 .191.037.26.104l4.732 4.542c.236.227.369.534.369.854s-.133.627-.369.854l-4.732 4.542a.38.38 0 0 1-.26.104a.36.36 0 0 1-.368-.354V11h-3.051c-4.241 0-5.803 3.5-5.803 3.5V12c0-2.761 2.331-5 5.208-5z" /></g></>;
const share_08 = <><path fill="none" stroke="currentColor" strokeWidth={1.5} d="M21 6.5a3 3 0 1 1-6 0a3 3 0 0 1 6 0ZM9 12a3 3 0 1 1-6 0a3 3 0 0 1 6 0Zm12 5.5a3 3 0 1 1-6 0a3 3 0 0 1 6 0ZM8.729 10.75l6.5-3m-6.5 5.5l6.5 3" /></>;
const shield_01 = <><path fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M18.709 3.495C16.817 2.554 14.5 2 12 2s-4.816.554-6.709 1.495c-.928.462-1.392.693-1.841 1.419S3 6.342 3 7.748v3.49c0 5.683 4.542 8.842 7.173 10.196c.734.377 1.1.566 1.827.566s1.093-.189 1.827-.566C16.457 20.08 21 16.92 21 11.237V7.748c0-1.406 0-2.108-.45-2.834s-.913-.957-1.841-1.419" /></>;
const shield_alert = <><g fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth={1.5}><path strokeLinejoin="round" d="M11.992 8v4m.125 3.75h-.125m.25 0a.25.25 0 1 1-.5 0a.25.25 0 0 1 .5 0" /><path d="M20.992 11.184V8.28c0-1.64 0-2.46-.404-2.995s-1.318-.794-3.145-1.314a25 25 0 0 1-3.229-1.173C13.016 2.266 12.417 2 11.993 2s-1.023.266-2.222.798c-.88.39-1.98.818-3.228 1.173c-1.828.52-2.742.78-3.146 1.314c-.404.535-.404 1.355-.404 2.995v2.904c0 5.625 5.063 9 7.594 10.336c.607.32.91.48 1.406.48s.8-.16 1.406-.48c2.531-1.336 7.594-4.711 7.594-10.336Z" /></g></>;
const source_code = <><path fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="m17 8l1.84 1.85c.773.778 1.16 1.167 1.16 1.65s-.387.872-1.16 1.65L17 15M7 8L5.16 9.85C4.387 10.628 4 11.017 4 11.5s.387.872 1.16 1.65L7 15m7.5-11l-5 16" /></>;
const sparkles = <><path fill="none" stroke="currentColor" strokeLinejoin="round" strokeWidth={1.5} d="m15 2l.539 2.392a5.39 5.39 0 0 0 4.07 4.07L22 9l-2.392.539a5.39 5.39 0 0 0-4.07 4.07L15 16l-.539-2.392a5.39 5.39 0 0 0-4.07-4.07L8 9l2.392-.539a5.39 5.39 0 0 0 4.07-4.07zM7 12l.385 1.708a3.85 3.85 0 0 0 2.907 2.907L12 17l-1.708.385a3.85 3.85 0 0 0-2.907 2.907L7 22l-.385-1.708a3.85 3.85 0 0 0-2.907-2.907L2 17l1.708-.385a3.85 3.85 0 0 0 2.907-2.907z" /></>;
const square_lock_02 = <><g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}><path d="M12 14.5v3m1-3a1 1 0 1 1-2 0a1 1 0 0 1 2 0M16.5 9V6.5a4.5 4.5 0 1 0-9 0V9" /><path d="M4.268 18.845c.225 1.67 1.608 2.979 3.292 3.056c1.416.065 2.855.099 4.44.099s3.024-.034 4.44-.1c1.684-.076 3.067-1.385 3.292-3.055c.147-1.09.268-2.207.268-3.345s-.121-2.255-.268-3.345c-.225-1.67-1.608-2.979-3.292-3.056A95 95 0 0 0 12 9c-1.585 0-3.024.034-4.44.1c-1.684.076-3.067 1.385-3.292 3.055C4.12 13.245 4 14.362 4 15.5s.121 2.255.268 3.345" /></g></>;
const store_01 = <><g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}><path d="M3.5 10v5c0 2.828 0 4.243.879 5.121C5.257 21 6.672 21 9.5 21h5c2.828 0 4.243 0 5.121-.879c.879-.878.879-2.293.879-5.121v-5" /><path d="M17 7.502a2.5 2.5 0 0 1-5-.002a2.5 2.5 0 0 1-5 0C7 8.88 5.827 10 4.379 10c-.78 0-1.479-.324-1.959-.84c-.825-.884-.294-2.186.394-3.172l.388-.53c.882-1.205 1.323-1.808 1.963-2.133S6.552 3 8.045 3l7.91.001c1.493 0 2.24 0 2.88.326c.64.324 1.08.927 1.962 2.133l.389.53c.688.986 1.22 2.288.394 3.173a2.67 2.67 0 0 1-1.959.839c-1.448 0-2.621-1.12-2.621-2.5M14.997 17c-.684.607-1.772 1-2.998 1S9.684 17.607 9 17" /></g></>;
const tick_02 = <><path fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="m5 14l3.5 3.5L19 6.5" /></>;
const tick_double_02 = <><path fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M2.5 13.833L6 17.5l1.024-1.073M16.5 6.5l-6.063 6.352m-2.937.981L11 17.5l10.5-11" /></>;
const upload_01 = <><path fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 17c0 .93 0 1.395.102 1.776a3 3 0 0 0 2.121 2.122C5.605 21 6.07 21 7 21h10c.93 0 1.395 0 1.776-.102a3 3 0 0 0 2.122-2.122C21 18.396 21 17.93 21 17m-4.5-9.5S13.186 3 12 3S7.5 7.5 7.5 7.5M12 4v12" /></>;
const user = <><g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}><path d="M20 21a7.53 7.53 0 0 0-7.005-6.934L12 14q-.531.015-1 .038c-3.7.181-6.716 3.268-7 6.962" /><circle cx="12" cy="7" r="4" /></g></>;
const user_add_01 = <><g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}><path d="M3 20.5c.284-3.694 3.3-6.78 7-6.962q.469-.023 1-.038l.995.066a7.5 7.5 0 0 1 2.005.412m4 1.522v6m3-3h-6" /><circle cx="11" cy="6.5" r="4" /></g></>;
const user_multiple = <><path fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 21c-.233-2.931-2.658-5.252-5.691-5.448L9.5 15.5q-.432.012-.812.03C5.681 15.672 3.231 18.097 3 21m9.75-11.25a3.25 3.25 0 1 1-6.5 0a3.25 3.25 0 0 1 6.5 0M21 17.501c-.23-2.87-2.546-5.226-5.5-5.505M15.988 9A3.25 3.25 0 0 0 17.5 6.25C17.5 4.455 16.05 3 14.26 3c-.879 0-1.676.351-2.26.921" /></>;
const user_remove_01 = <><g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}><path d="M12.495 14.066L11.5 14q-.531.015-1 .038c-3.7.181-6.716 3.268-7 6.962m17-5L18 18.5m0 0L15.5 21m2.5-2.5l2.5 2.5M18 18.5L15.5 16" /><circle cx="11.5" cy="7" r="4" /></g></>;
const view = <><g fill="none" stroke="currentColor" strokeWidth={1.5}><path d="M21.544 11.045c.304.426.456.64.456.955c0 .316-.152.529-.456.955C20.178 14.871 16.689 19 12 19c-4.69 0-8.178-4.13-9.544-6.045C2.152 12.529 2 12.315 2 12c0-.316.152-.529.456-.955C3.822 9.129 7.311 5 12 5c4.69 0 8.178 4.13 9.544 6.045Z" /><path d="M15 12a3 3 0 1 0-6 0a3 3 0 0 0 6 0Z" /></g></>;
const wrench_01 = <><path fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="m3.744 16.111l4.918-3.513a2 2 0 0 0 .838-1.627V7.5a5 5 0 0 1 5-5H18l-3.019 4.313a1 1 0 0 0 .112 1.28l.814.814a1 1 0 0 0 1.28.112L21.5 6v3.5a5 5 0 0 1-5 5h-3.47a2 2 0 0 0-1.628.838l-3.513 4.918a2.971 2.971 0 1 1-4.145-4.145" /></>;

const share_03 = <><path fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7s2.196-2.716 3.404-3.761a.9.9 0 0 1 .63-.238a.92.92 0 0 1 .562.238C13.804 4.284 16 7 16 7m-3.966-3v11M8 11c-1.4 0-2.1 0-2.635.273a2.5 2.5 0 0 0-1.093 1.092C4 12.9 4 13.6 4 15v1c0 2.357 0 3.535.732 4.268S6.643 21 9 21h6c2.357 0 3.535 0 4.268-.732C20 19.535 20 18.357 20 16v-1c0-1.4 0-2.1-.273-2.635a2.5 2.5 0 0 0-1.092-1.092C18.1 11 17.4 11 16 11" /></>;

// Names follow what the components already use, so call sites read naturally.
export const ArrowBigDown = hi("arrow-down-big", arrow_down_big);
export const ArrowBigUp = hi("arrow-up-big", arrow_up_big);
export const ArrowDown = hi("arrow-down-02", arrow_down_02);
export const ArrowLeft = hi("arrow-left-02", arrow_left_02);
export const ArrowRight = hi("arrow-right-02", arrow_right_02);
export const ArrowUp = hi("arrow-up-02", arrow_up_02);
export const ArrowUpRight = hi("arrow-up-right-01", arrow_up_right_01);
export const AtSign = hi("at", at);
export const BadgeCheck = hi("checkmark-badge-01", checkmark_badge_01);
export const Bell = hi("notification-01", notification_01);
export const BellFilled = hi("notification-01", notification_01_f);
export const Bookmark = hi("bookmark-02", bookmark_02);
export const BookmarkFilled = hi("bookmark-02", bookmark_02_f);
export const Briefcase = hi("briefcase-01", briefcase_01);
export const Building2 = hi("building-03", building_03);
export const CalendarClock = hi("hourglass", hourglass);
export const CalendarDays = hi("calendar-03", calendar_03);
export const Check = hi("tick-02", tick_02);
export const CheckCheck = hi("tick-double-02", tick_double_02);
export const ChevronDown = hi("arrow-down-01", arrow_down_01);
export const ChevronLeft = hi("arrow-left-01", arrow_left_01);
export const ChevronRight = hi("arrow-right-01", arrow_right_01);
export const ChevronUp = hi("arrow-up-01", arrow_up_01);
export const CaretUp = hi("arrow-up-01", arrow_up_01);
export const SquarePlus = hi("add-square", add_square);
export const CircleCheckIcon = hi("checkmark-circle-02", checkmark_circle_02);
export const Clock = hi("clock-01", clock_01);
export const CodeXml = hi("source-code", source_code);
export const Coins = hi("coins-01", coins_01);
export const Compass = hi("compass-01", compass_01);
export const ExternalLink = hi("link-square-02", link_square_02);
export const Eye = hi("view", view);
export const Flame = hi("fire", fire);
export const FolderHeart = hi("folder-favourite", folder_favourite);
export const FolderKanban = hi("folder-library", folder_library);
export const FolderPlus = hi("folder-add", folder_add);
export const Globe = hi("globe-02", globe_02);
export const HandHeart = hi("charity", charity);
export const Hash = hi("hashtag", hashtag);
export const Heart = hi("favourite", favourite);
export const HeartFilled = hi("favourite", favourite_f);
export const Upvote = hi("arrow-up-big", arrow_up_big);
export const UpvoteFilled = hi("arrow-up-big", arrow_up_big_f);
export const House = hi("home-01", home_01);
export const HouseFilled = hi("home-01", home_01);
export const UserFilled = hi("user", user);
export const Send = hi("sent", sent);
export const FolderFilled = hi("folder-01", folder_01);
export const FolderOutline = hi("folder-01", folder_01);
export const ImagesFilled = hi("image-02", image_02);
export const ImagesOutline = hi("image-02", image_02);
export const CommentsFilled = hi("message-multiple-01", message_multiple_01);
export const CommentsOutline = hi("message-multiple-01", message_multiple_01);
export const BuildingFilled = hi("building-03", building_03);
export const BuildingOutline = hi("building-03", building_03);
export const HandshakeFilled = hi("agreement-02", agreement_02);
export const HandshakeOutline = hi("agreement-02", agreement_02);
export const LightbulbFilled = hi("bulb", bulb);
export const LightbulbOutline = hi("bulb", bulb);
export const SquarePlusOutline = hi("add-square", add_square);
export const ImagePlus = hi("image-add-02", image_add_02);
export const Images = hi("image-02", image_02);
export const InfoIcon = hi("information-circle", information_circle);
export const LayoutGrid = hi("dashboard-square-02", dashboard_square_02);
export const Link2 = hi("link-01", link_01);
export const Loader2 = hi("loading-03", loading_03);
export const Lock = hi("square-lock-02", square_lock_02);
export const LogOut = hi("logout-03", logout_03);
export const Mail = hi("mail-01", mail_01);
export const MapPin = hi("location-01", location_01);
export const Megaphone = hi("megaphone-01", megaphone_01);
export const Menu = hi("menu-01", menu_01);
export const MessageCircle = hi("bubble-chat", bubble_chat);
export const MessageSquare = hi("message-01", message_01);
export const MessageSquareHeart = hi("bubble-chat-favourite", bubble_chat_favourite);
export const MessagesSquare = hi("message-multiple-01", message_multiple_01);
export const Minus = hi("minus-sign", minus_sign);
export const OctagonXIcon = hi("cancel-circle", cancel_circle);
export const Palette = hi("paint-board", paint_board);
export const PenLine = hi("pencil-edit-02", pencil_edit_02);
export const PenSquare = hi("note-edit", note_edit);
export const Pencil = hi("pencil-edit-01", pencil_edit_01);
export const Play = hi("play", play);
export const Plus = hi("plus-sign", plus_sign);
export const Reply = hi("arrow-turn-backward", arrow_turn_backward);
export const RotateCw = hi("refresh", refresh);
export const ScrollText = hi("license-draft", license_draft);
export const Search = hi("search-01", search_01);
export const Settings = hi("settings-02", settings_02);
export const Share2 = hi("share-01", share_01);
export const ShareNodes = hi("share-08", share_08);
export const Shield = hi("shield-01", shield_01);
export const ShieldAlert = hi("shield-alert", shield_alert);
export const ShieldCheck = hi("security-check", security_check);
export const Sparkles = hi("sparkles", sparkles);
export const Store = hi("store-01", store_01);
export const Trash2 = hi("delete-02", delete_02);
export const TriangleAlert = hi("alert-02", alert_02);
export const Trophy = hi("champion", champion);
export const Upload = hi("upload-01", upload_01);
export const UserMinus = hi("user-remove-01", user_remove_01);
export const UserPlus = hi("user-add-01", user_add_01);
export const UserRound = hi("user", user);
export const Users = hi("user-multiple", user_multiple);
export const X = hi("cancel-01", cancel_01);
export const Banknote = hi("money-02", money_02);
export const BookMarked = hi("book-02", book_02);
export const CheckCircle2 = hi("checkmark-circle-02", checkmark_circle_02);
export const CircleHelp = hi("help-circle", help_circle);
export const Code2 = hi("source-code", source_code);
export const Frame = hi("image-composition", image_composition);
export const GraduationCap = hi("mortarboard-02", mortarboard_02);
export const Hammer = hi("hammer-01", hammer_01);
export const HandCoins = hi("hand-coins", hand_coins);
export const Handshake = hi("agreement-02", agreement_02);
export const Landmark = hi("bank", bank);
export const Lightbulb = hi("bulb", bulb);
export const PenTool = hi("pen-tool-02", pen_tool_02);
export const Rocket = hi("rocket-01", rocket_01);
export const School = hi("school", school);
export const Wrench = hi("wrench-01", wrench_01);
export const CommentSolid = hi("bubble-chat", bubble_chat_f);
export const MoreVertical = hi("more-vertical", more_vertical);
export const MoreHorizontal = hi("more-horizontal", more_horizontal);
export const Filter = hi("filter-horizontal", filter_horizontal);
export const Repost = hi("repeat", repeat);
export const Inbox = hi("inbox", inbox);
export const Note = hi("note-01", note_01);
export const Package = hi("package", package_);
export const CollectionAdd = hi("dashboard-square-add", dashboard_square_add);
export const ChatAdd = hi("bubble-chat-add", bubble_chat_add);
export const Fire = hi("fire-03", fire_03);
export const NewBadge = hi("new-releases", new_releases);
export const Crane = hi("crane-tower", crane_tower);
/** Peerlist's share: a tray with an arrow up out of it. */
export const ShareUp = hi("share-03", share_03);
export const CheckIcon = Check;
export const ChevronDownIcon = ChevronDown;
export const ChevronRightIcon = ChevronRight;
export const ChevronUpIcon = ChevronUp;
export const Globe2 = Globe;
export const Loader2Icon = Loader2;
export const SearchIcon = Search;
export const TriangleAlertIcon = TriangleAlert;
export const XIcon = X;

// Social platforms (profile links).
export const InstagramIcon = fa(faInstagram);
export const XBrandIcon = fa(faXTwitter);

export const LinkedinIcon = fa(faLinkedin);
export const YoutubeIcon = fa(faYoutube);
export const DribbbleIcon = fa(faDribbble);
export const GithubIcon = fa(faGithub);
export const BehanceIcon = fa(faBehance);
