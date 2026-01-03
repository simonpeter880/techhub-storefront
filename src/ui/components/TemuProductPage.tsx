"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
	Star,
	Heart,
	Share2,
	Truck,
	Shield,
	RotateCcw,
	ChevronLeft,
	ChevronRight,
	Check,
	Minus,
	Plus,
	ShoppingCart,
	Tag,
	TrendingUp,
	Clock,
	Package,
	Award,
	MessageCircle,
	ThumbsUp,
	ChevronDown,
} from "lucide-react";
import { formatMoney } from "@/lib/utils";
import { WishlistButton } from "./WishlistButton";
import { ProductReviewsInline } from "./ProductReviewsInline";
import { Toast, useToast } from "./Toast";

interface ProductImage {
	url: string;
	alt?: string;
}

interface ProductVariant {
	id: string;
	name: string;
	quantityAvailable?: number;
	pricing?: {
		price?: {
			gross: {
				amount: number;
				currency: string;
			};
		};
	};
}

interface Product {
	id: string;
	name: string;
	slug: string;
	description?: string;
	thumbnail?: ProductImage;
	media?: ProductImage[];
	variants?: ProductVariant[];
	category?: {
		name: string;
		slug: string;
	};
	pricing?: {
		priceRange?: {
			start?: {
				gross: {
					amount: number;
					currency: string;
				};
			};
			stop?: {
				gross: {
					amount: number;
					currency: string;
				};
			};
		};
	};
	rating?: number;
	reviews?: any[];
}

interface TemuProductPageProps {
	product: Product;
	channel: string;
	selectedVariant?: ProductVariant;
	onAddToCart: () => void;
}

export function TemuProductPage({
	product,
	channel,
	selectedVariant,
	onAddToCart,
}: TemuProductPageProps) {
	const [currentImageIndex, setCurrentImageIndex] = useState(0);
	const [quantity, setQuantity] = useState(1);
	const [selectedVariantId, setSelectedVariantId] = useState(
		selectedVariant?.id || product.variants?.[0]?.id || ""
	);
	const [activeTab, setActiveTab] = useState("description");
	const [isAddingToCart, setIsAddingToCart] = useState(false);
	const { toasts, success, error, removeToast } = useToast();

	// Handle Add to Cart with feedback
	const handleAddToCart = async () => {
		setIsAddingToCart(true);
		try {
			await onAddToCart();
			success("Added to cart!");
		} catch (err) {
			error("Failed to add to cart");
		} finally {
			setIsAddingToCart(false);
		}
	};

	// Handle Share functionality
	const handleShare = async () => {
		const shareData = {
			title: product.name,
			text: `Check out ${product.name}!`,
			url: window.location.href,
		};

		try {
			if (navigator.share) {
				await navigator.share(shareData);
			} else {
				// Fallback: copy to clipboard
				await navigator.clipboard.writeText(window.location.href);
				success("Link copied to clipboard!");
			}
		} catch (err) {
			console.error("Error sharing:", err);
		}
	};

	// Get all product images
	const images = [
		product.thumbnail,
		...(product.media || []),
	].filter((img): img is ProductImage => !!img);

	// Calculate price and discount
	const basePrice = selectedVariant?.pricing?.price?.gross.amount || product.pricing?.priceRange?.start?.gross.amount || 0;
	const originalPrice = Math.floor(basePrice * 1.15); // Simulated discount
	const discount = Math.floor(((originalPrice - basePrice) / originalPrice) * 100);
	const savings = originalPrice - basePrice;

	// Check availability
	const isAvailable = selectedVariant ? (selectedVariant.quantityAvailable ?? 0) > 0 : product.variants?.some((v) => (v.quantityAvailable ?? 0) > 0) || false;
	const stockCount = selectedVariant?.quantityAvailable || 0;

	// Calculate rating stats (simulated)
	const rating = product.rating || 4.7;
	const reviewCount = product.reviews?.length || 1234;
	const ratingDistribution = [
		{ stars: 5, percentage: 75 },
		{ stars: 4, percentage: 15 },
		{ stars: 3, percentage: 6 },
		{ stars: 2, percentage: 2 },
		{ stars: 1, percentage: 2 },
	];

	const handlePrevImage = () => {
		setCurrentImageIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
	};

	const handleNextImage = () => {
		setCurrentImageIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
	};

	const handleQuantityChange = (delta: number) => {
		const newQuantity = Math.max(1, Math.min(stockCount, quantity + delta));
		setQuantity(newQuantity);
	};

	return (
		<div className="min-h-screen bg-gray-50">
			{/* Breadcrumb */}
			<div className="bg-white border-b border-gray-200">
				<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
					<nav className="flex items-center gap-2 text-sm">
						<Link href={`/${channel}/`} className="text-gray-600 hover:text-temu-600">
							Home
						</Link>
						<ChevronRight size={14} className="text-gray-400" />
						{product.category && (
							<>
								<Link
									href={`/${channel}/categories/${product.category.slug}`}
									className="text-gray-600 hover:text-temu-600"
								>
									{product.category.name}
								</Link>
								<ChevronRight size={14} className="text-gray-400" />
							</>
						)}
						<span className="text-gray-900 font-semibold truncate">{product.name}</span>
					</nav>
				</div>
			</div>

			<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
				<div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
					{/* Left Column - Image Gallery */}
					<div className="space-y-4">
						{/* Main Image */}
						<div className="relative bg-white rounded-xl overflow-hidden border border-gray-200 aspect-square">
							{discount > 0 && (
								<div className="absolute top-4 left-4 z-10 bg-secondary-500 text-white px-3 py-1 rounded-full font-bold text-sm">
									-{discount}%
								</div>
							)}
							{images.length > 0 && (
								<Image
									src={images[currentImageIndex].url}
									alt={images[currentImageIndex].alt || product.name}
									fill
									className="object-contain p-8"
									priority
								/>
							)}
							{images.length > 1 && (
								<>
									<button
										onClick={handlePrevImage}
										className="absolute left-2 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white p-2 rounded-full shadow-lg transition-all"
									>
										<ChevronLeft size={24} />
									</button>
									<button
										onClick={handleNextImage}
										className="absolute right-2 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white p-2 rounded-full shadow-lg transition-all"
									>
										<ChevronRight size={24} />
									</button>
								</>
							)}
						</div>

						{/* Thumbnail Gallery */}
						{images.length > 1 && (
							<div className="grid grid-cols-5 gap-2">
								{images.slice(0, 5).map((image, index) => (
									<button
										key={index}
										onClick={() => setCurrentImageIndex(index)}
										className={`aspect-square bg-white rounded-lg overflow-hidden border-2 transition-all ${
											currentImageIndex === index
												? "border-temu-500"
												: "border-gray-200 hover:border-gray-300"
										}`}
									>
										<Image
											src={image.url}
											alt={image.alt || `${product.name} ${index + 1}`}
											width={100}
											height={100}
											className="w-full h-full object-cover"
										/>
									</button>
								))}
							</div>
						)}
					</div>

					{/* Right Column - Product Info */}
					<div className="space-y-6">
						{/* Title and Rating */}
						<div>
							<h1 className="text-3xl font-black text-gray-900 mb-3">{product.name}</h1>
							<div className="flex items-center gap-4 mb-4">
								<div className="flex items-center gap-1">
									{[...Array(5)].map((_, i) => (
										<Star
											key={i}
											size={18}
											className={
												i < Math.floor(rating)
													? "fill-yellow-400 text-yellow-400"
													: "text-gray-300"
											}
										/>
									))}
									<span className="ml-2 font-bold text-gray-900">{rating.toFixed(1)}</span>
								</div>
								<div className="h-4 w-px bg-gray-300" />
								<button className="text-sm text-temu-600 hover:text-temu-700 font-semibold">
									{reviewCount.toLocaleString()} Reviews
								</button>
								<div className="h-4 w-px bg-gray-300" />
								<button className="text-sm text-gray-600 hover:text-gray-900">
									<MessageCircle size={16} className="inline mr-1" />
									Ask Question
								</button>
							</div>
						</div>

						{/* Price */}
						<div className="bg-gradient-to-r from-temu-50 to-orange-50 rounded-xl p-6 border border-temu-200">
							<div className="flex items-baseline gap-3 mb-2">
								<span className="text-4xl font-black text-secondary-500">
									UGX {basePrice.toLocaleString()}
								</span>
								{discount > 0 && (
									<>
										<span className="text-xl text-gray-400 line-through">
											UGX {originalPrice.toLocaleString()}
										</span>
										<span className="bg-secondary-500 text-white text-sm font-bold px-2 py-1 rounded">
											Save {discount}%
										</span>
									</>
								)}
							</div>
							{savings > 0 && (
								<p className="text-green-600 font-semibold flex items-center gap-1">
									<TrendingUp size={16} />
									You save UGX {savings.toLocaleString()}!
								</p>
							)}
						</div>

						{/* Variant Selector */}
						{product.variants && product.variants.length > 1 && (
							<div>
								<h3 className="font-bold text-gray-900 mb-3">
									Select Variant:
								</h3>
								<div className="flex flex-wrap gap-2">
									{product.variants.map((variant) => (
										<button
											key={variant.id}
											onClick={() => setSelectedVariantId(variant.id)}
											className={`px-4 py-2 rounded-lg border-2 font-semibold transition-all ${
												selectedVariantId === variant.id
													? "border-temu-500 bg-temu-50 text-temu-700"
													: "border-gray-200 hover:border-gray-300 text-gray-700"
											}`}
										>
											{variant.name}
										</button>
									))}
								</div>
							</div>
						)}

						{/* Stock Status */}
						<div className="flex items-center gap-3">
							{isAvailable ? (
								<>
									<div className="flex items-center gap-2 text-green-600 font-semibold">
										<Check size={20} className="bg-green-100 rounded-full p-0.5" />
										In Stock
									</div>
									{stockCount < 10 && stockCount > 0 && (
										<span className="text-red-600 font-semibold">
											Only {stockCount} left!
										</span>
									)}
								</>
							) : (
								<div className="text-red-600 font-semibold">Out of Stock</div>
							)}
						</div>

						{/* Quantity Selector */}
						<div>
							<h3 className="font-bold text-gray-900 mb-3">Quantity:</h3>
							<div className="flex items-center gap-3">
								<div className="flex items-center border-2 border-gray-300 rounded-lg">
									<button
										onClick={() => handleQuantityChange(-1)}
										disabled={quantity <= 1}
										className="p-3 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
									>
										<Minus size={18} />
									</button>
									<div className="px-6 py-3 font-bold text-lg border-x-2 border-gray-300">
										{quantity}
									</div>
									<button
										onClick={() => handleQuantityChange(1)}
										disabled={quantity >= stockCount}
										className="p-3 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
									>
										<Plus size={18} />
									</button>
								</div>
								<span className="text-sm text-gray-600">
									{stockCount} available
								</span>
							</div>
						</div>

						{/* Action Buttons */}
						<div className="space-y-3">
							<button
								onClick={handleAddToCart}
								disabled={!isAvailable || !selectedVariantId || isAddingToCart}
								className="w-full bg-gradient-to-r from-temu-500 to-temu-600 text-white font-bold py-4 px-6 rounded-lg hover:from-temu-600 hover:to-temu-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg hover:shadow-xl flex items-center justify-center gap-2"
							>
								<ShoppingCart size={20} />
								{isAddingToCart ? "Adding..." : "Add to Cart"}
							</button>
							<div className="grid grid-cols-2 gap-3">
								<WishlistButton
									productId={product.id}
									channel={channel}
									variant="button"
									size="md"
								/>
								<button
									onClick={handleShare}
									className="flex items-center justify-center gap-2 px-4 py-3 bg-white text-gray-700 border-2 border-gray-300 hover:border-gray-400 rounded-lg font-semibold transition-all"
								>
									<Share2 size={20} />
									Share
								</button>
							</div>
						</div>

						{/* Trust Badges */}
						<div className="grid grid-cols-3 gap-4 pt-6 border-t border-gray-200">
							<div className="text-center">
								<div className="bg-green-100 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-2">
									<Truck className="text-green-600" size={24} />
								</div>
								<p className="text-xs font-semibold text-gray-900">Free Shipping</p>
								<p className="text-xs text-gray-600">Orders over 50K</p>
							</div>
							<div className="text-center">
								<div className="bg-blue-100 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-2">
									<Shield className="text-blue-600" size={24} />
								</div>
								<p className="text-xs font-semibold text-gray-900">Secure Payment</p>
								<p className="text-xs text-gray-600">100% Protected</p>
							</div>
							<div className="text-center">
								<div className="bg-purple-100 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-2">
									<RotateCcw className="text-purple-600" size={24} />
								</div>
								<p className="text-xs font-semibold text-gray-900">Easy Returns</p>
								<p className="text-xs text-gray-600">30 Days Policy</p>
							</div>
						</div>

						{/* Flash Sale Timer (Optional) */}
						<div className="bg-gradient-to-r from-red-500 to-orange-500 rounded-xl p-4 text-white">
							<div className="flex items-center justify-between">
								<div className="flex items-center gap-2">
									<Tag size={20} />
									<span className="font-bold">Flash Deal Ends In:</span>
								</div>
								<div className="flex gap-2">
									<div className="bg-white/20 px-3 py-1 rounded font-bold">
										12<span className="text-xs ml-1">H</span>
									</div>
									<div className="bg-white/20 px-3 py-1 rounded font-bold">
										34<span className="text-xs ml-1">M</span>
									</div>
									<div className="bg-white/20 px-3 py-1 rounded font-bold">
										56<span className="text-xs ml-1">S</span>
									</div>
								</div>
							</div>
						</div>
					</div>
				</div>

				{/* Product Details Tabs */}
				<div className="bg-white rounded-xl shadow-sm border border-gray-100 mb-8">
					{/* Tab Headers */}
					<div className="border-b border-gray-200">
						<div className="flex overflow-x-auto">
							{["description", "reviews", "shipping"].map((tab) => (
								<button
									key={tab}
									onClick={() => setActiveTab(tab)}
									className={`px-6 py-4 font-bold whitespace-nowrap transition-all ${
										activeTab === tab
											? "text-temu-600 border-b-2 border-temu-600"
											: "text-gray-600 hover:text-gray-900"
									}`}
								>
									{tab === "description" && "Product Details"}
									{tab === "reviews" && `Reviews (${reviewCount})`}
									{tab === "shipping" && "Shipping & Returns"}
								</button>
							))}
						</div>
					</div>

					{/* Tab Content */}
					<div className="p-6">
						{activeTab === "description" && (
							<div className="prose max-w-none">
								{product.description ? (
									<div dangerouslySetInnerHTML={{ __html: product.description }} />
								) : (
									<p className="text-gray-600">
										{product.name} - High quality product with excellent features and
										performance. Perfect for your needs.
									</p>
								)}
							</div>
						)}

						{activeTab === "reviews" && (
							<ProductReviewsInline
								productId={product.id}
								productName={product.name}
								channel={channel}
							/>
						)}

						{activeTab === "shipping" && (
							<div className="space-y-6">
								<div className="flex items-start gap-4">
									<Truck className="text-temu-600 mt-1" size={24} />
									<div>
										<h3 className="font-bold text-gray-900 mb-2">Free Shipping</h3>
										<p className="text-gray-600">
											Free standard shipping on orders over UGX 50,000. Estimated delivery
											3-7 business days.
										</p>
									</div>
								</div>
								<div className="flex items-start gap-4">
									<Package className="text-blue-600 mt-1" size={24} />
									<div>
										<h3 className="font-bold text-gray-900 mb-2">Express Shipping</h3>
										<p className="text-gray-600">
											Express delivery available for UGX 5,000. Get your order in 1-2
											business days.
										</p>
									</div>
								</div>
								<div className="flex items-start gap-4">
									<RotateCcw className="text-purple-600 mt-1" size={24} />
									<div>
										<h3 className="font-bold text-gray-900 mb-2">30-Day Returns</h3>
										<p className="text-gray-600">
											Not satisfied? Return within 30 days for a full refund. Item must be
											unused and in original packaging.
										</p>
									</div>
								</div>
								<div className="flex items-start gap-4">
									<Shield className="text-green-600 mt-1" size={24} />
									<div>
										<h3 className="font-bold text-gray-900 mb-2">Buyer Protection</h3>
										<p className="text-gray-600">
											Your purchase is protected. If the item doesn't match the description,
											we'll make it right.
										</p>
									</div>
								</div>
							</div>
						)}
					</div>
				</div>

				</div>

			{/* Toast Notifications */}
			{toasts.map((toast) => (
				<Toast
					key={toast.id}
					message={toast.message}
					type={toast.type}
					onClose={() => removeToast(toast.id)}
				/>
			))}
		</div>
	);
}
