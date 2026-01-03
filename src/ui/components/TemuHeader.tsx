"use client";

import { Search, ShoppingCart, Menu, Heart, Package } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/contexts/CartContext";
import { useWishlistContext } from "@/context/WishlistContext";
import { AccountDropdown } from "./AccountDropdown";
import { logout } from "@/app/actions";

interface UserData {
	email: string;
	firstName: string;
	isLoggedIn: boolean;
}

export function TemuHeader({ channel, user }: { channel: string; user: UserData | null }) {
	const [searchQuery, setSearchQuery] = useState("");
	const router = useRouter();
	const { getTotalItems } = useCart();
	const cartItemCount = getTotalItems();
	const { itemCount: wishlistCount } = useWishlistContext();

	const handleSignOut = async () => {
		await logout();
		router.push(`/${channel}/`);
		router.refresh();
	};

	const handleSearch = (e: React.FormEvent) => {
		e.preventDefault();
		if (searchQuery.trim()) {
			router.push(`/${channel}/search?query=${encodeURIComponent(searchQuery.trim())}`);
		}
	};

	const handleQuickSearch = (term: string) => {
		router.push(`/${channel}/search?query=${encodeURIComponent(term)}`);
	};

	return (
		<header className="sticky top-0 z-50 bg-white shadow-md">
			{/* Top Banner */}
			<div className="bg-gradient-to-r from-temu-500 to-temu-600 text-white py-1.5 text-center text-sm font-medium">
				<div className="flex items-center justify-center gap-2">
					<span>⚡</span>
					<span>Free shipping on orders over $50 | Download App for Extra Savings</span>
					<span>⚡</span>
				</div>
			</div>

			{/* Main Header */}
			<div className="mx-auto max-w-7xl px-4">
				<div className="flex items-center gap-4 py-3">
					{/* Logo */}
					<Link href={`/${channel}/`} className="flex items-center">
						<div className="bg-temu-500 text-white font-black text-2xl px-4 py-2 rounded-lg">
							TECHHUB
						</div>
					</Link>

					{/* Search Bar */}
					<form onSubmit={handleSearch} className="flex-1 max-w-2xl">
						<div className="relative">
							<input
								type="text"
								value={searchQuery}
								onChange={(e) => setSearchQuery(e.target.value)}
								placeholder="Search for electronics, deals, and more..."
								className="w-full pl-4 pr-12 py-3 border-2 border-gray-200 rounded-full focus:border-temu-500 focus:outline-none text-sm"
							/>
							<button
								type="submit"
								className="absolute right-1 top-1 bottom-1 px-6 bg-temu-500 text-white rounded-full hover:bg-temu-600 transition-colors"
							>
								<Search size={18} />
							</button>
						</div>
						{/* Popular Searches */}
						<div className="mt-2 flex gap-2 text-xs text-gray-600">
							<span className="text-gray-400">Popular:</span>
							<button type="button" onClick={() => handleQuickSearch("iPhone")} className="hover:text-temu-500">iPhone</button>
							<span>•</span>
							<button type="button" onClick={() => handleQuickSearch("Wireless Earbuds")} className="hover:text-temu-500">Wireless Earbuds</button>
							<span>•</span>
							<button type="button" onClick={() => handleQuickSearch("Gaming Laptop")} className="hover:text-temu-500">Gaming Laptops</button>
						</div>
					</form>

					{/* Right Side Icons */}
					<div className="flex items-center gap-4">
						{/* Orders */}
						<Link href={`/${channel}/orders`} className="flex flex-col items-center text-gray-700 hover:text-temu-500 transition-colors">
							<Package size={24} />
							<span className="text-xs mt-1">Orders</span>
						</Link>

						{/* Account Dropdown */}
						<AccountDropdown user={user} channel={channel} onSignOut={handleSignOut} />

						{/* Wishlist */}
						<Link href={`/${channel}/wishlist`} className="relative flex flex-col items-center text-gray-700 hover:text-temu-500 transition-colors">
							<Heart size={24} />
							{wishlistCount > 0 && (
								<span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
									{wishlistCount}
								</span>
							)}
							<span className="text-xs mt-1">Wishlist</span>
						</Link>

						{/* Cart */}
						<Link href={`/${channel}/cart/`} className="relative flex flex-col items-center text-gray-700 hover:text-temu-500 transition-colors">
							<ShoppingCart size={24} />
							{cartItemCount > 0 && (
								<span className="absolute -top-1 -right-1 bg-secondary-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
									{cartItemCount}
								</span>
							)}
							<span className="text-xs mt-1">Cart</span>
						</Link>
					</div>
				</div>
			</div>

			{/* Category Navigation */}
			<div className="bg-gray-50 border-t border-gray-200">
				<div className="mx-auto max-w-7xl px-4">
					<div className="flex items-center gap-6 py-2 text-sm overflow-x-auto">
						<Link href={`/${channel}/categories/mobile-phones-mobile-technology`} className="whitespace-nowrap text-gray-700 hover:text-temu-500 font-medium">
							📱 Phones
						</Link>
						<Link href={`/${channel}/categories/computers-laptops-workstations`} className="whitespace-nowrap text-gray-700 hover:text-temu-500 font-medium">
							💻 Computers
						</Link>
						<Link href={`/${channel}/categories/tablets-e-readers`} className="whitespace-nowrap text-gray-700 hover:text-temu-500 font-medium">
							📲 Tablets
						</Link>
						<Link href={`/${channel}/categories/gaming-esports`} className="whitespace-nowrap text-gray-700 hover:text-temu-500 font-medium">
							🎮 Gaming
						</Link>
						<Link href={`/${channel}/categories/audio-sound-music-equipment`} className="whitespace-nowrap text-gray-700 hover:text-temu-500 font-medium">
							🎧 Audio
						</Link>
						<Link href={`/${channel}/categories/smart-home-iot`} className="whitespace-nowrap text-gray-700 hover:text-temu-500 font-medium">
							🏠 Smart Home
						</Link>
						<Link href={`/${channel}/categories/cameras-drones-imaging`} className="whitespace-nowrap text-gray-700 hover:text-temu-500 font-medium">
							📷 Cameras
						</Link>
						<Link href={`/${channel}/categories/refurbished-used-clearance`} className="whitespace-nowrap text-secondary-500 hover:text-secondary-600 font-bold">
							💰 Clearance
						</Link>
					</div>
				</div>
			</div>

			{/* Mobile Bottom Nav */}
			<div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-50 shadow-lg">
				<div className="grid grid-cols-5 gap-1 py-2 px-2">
					<Link href={`/${channel}/`} className="flex flex-col items-center text-gray-600 hover:text-temu-500">
						<Menu size={22} />
						<span className="text-xs mt-1">Shop</span>
					</Link>
					<Link href={`/${channel}/orders`} className="flex flex-col items-center text-gray-600 hover:text-temu-500">
						<Package size={22} />
						<span className="text-xs">Orders</span>
					</Link>
					<Link href={`/${channel}/wishlist`} className="relative flex flex-col items-center text-gray-600 hover:text-temu-500">
						<Heart size={22} />
						{wishlistCount > 0 && (
							<span className="absolute -top-1 left-1/2 bg-red-500 text-white text-xs font-bold rounded-full w-4 h-4 flex items-center justify-center">
								{wishlistCount}
							</span>
						)}
						<span className="text-xs mt-1">Wishlist</span>
					</Link>
					<Link href={`/${channel}/cart/`} className="relative flex flex-col items-center text-gray-600 hover:text-temu-500">
						<ShoppingCart size={22} />
						{cartItemCount > 0 && (
							<span className="absolute -top-1 left-1/2 bg-secondary-500 text-white text-xs font-bold rounded-full w-4 h-4 flex items-center justify-center">
								{cartItemCount}
							</span>
						)}
						<span className="text-xs mt-1">Cart</span>
					</Link>
					<Link href={`/${channel}/account/`} className="flex flex-col items-center text-gray-600 hover:text-temu-500">
						{user ? (
							<div className="w-6 h-6 rounded-full bg-gradient-to-r from-temu-500 to-temu-600 text-white flex items-center justify-center font-bold text-xs">
								{user.firstName.charAt(0).toUpperCase()}
							</div>
						) : (
							<div className="w-6 h-6 rounded-full bg-gray-200 flex items-center justify-center">
								<span className="text-gray-500 text-xs">?</span>
							</div>
						)}
						<span className="text-xs mt-1">Account</span>
					</Link>
				</div>
			</div>
		</header>
	);
}
