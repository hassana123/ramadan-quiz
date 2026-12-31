import Image from "next/image";
import coin from "@/assets/coin.png";

export function CoinIcon({ className = "size-6" }) {
  return <Image src={coin} alt="" className={`object-contain ${className}`} />;
}
