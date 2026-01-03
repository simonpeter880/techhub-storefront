import { Inter } from "next/font/google";
import "./globals.css";
import { Suspense, type ReactNode } from "react";
import { type Metadata } from "next";
import { DraftModeNotification } from "@/ui/components/DraftModeNotification";
import { CartProvider } from "@/contexts/CartContext";
import { WishlistProvider } from "@/context/WishlistContext";
import { RecentlyViewedProvider } from "@/contexts/RecentlyViewedContext";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
	title: "TechHub Electronics - Your Premier Electronics Store",
	description: "Shop the latest smartphones, laptops, tablets, gaming consoles, smart home devices, and electronics accessories at competitive prices.",
	metadataBase: process.env.NEXT_PUBLIC_STOREFRONT_URL
		? new URL(process.env.NEXT_PUBLIC_STOREFRONT_URL)
		: undefined,
};

export default function RootLayout(props: { children: ReactNode }) {
	const { children } = props;

	return (
		<html lang="en" className="min-h-dvh">
			<body className={`${inter.className} min-h-dvh`}>
				<CartProvider>
					<WishlistProvider>
						<RecentlyViewedProvider>
							{children}
							<Suspense>
								<DraftModeNotification />
							</Suspense>
						</RecentlyViewedProvider>
					</WishlistProvider>
				</CartProvider>
			</body>
		</html>
	);
}
