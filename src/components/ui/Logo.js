import Image from "next/image";
import logo from "@/assets/logo.svg";

// The white "Hallaly" wordmark, for dark backgrounds. Set the width with className.
export function Logo({ className = "w-38" }) {
  return <Image src={logo} alt="Hallaly" loading="eager" className={className} />;
}
