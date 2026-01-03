"use client";

import { useState, useEffect, useCallback } from "react";

interface WishlistItem {
	id: string;
	productId: string;
	variantId?: string;
	addedAt: string;
}

interface UseWishlistReturn {
	items: WishlistItem[];
	isLoading: boolean;
	isInWishlist: (productId: string, variantId?: string) => boolean;
	addToWishlist: (productId: string, variantId?: string) => Promise<void>;
	removeFromWishlist: (productId: string, variantId?: string) => Promise<void>;
	toggleWishlist: (productId: string, variantId?: string) => Promise<void>;
	clearWishlist: () => void;
	itemCount: number;
}

const STORAGE_KEY = "techhub_wishlist";

export function useWishlist(): UseWishlistReturn {
	const [items, setItems] = useState<WishlistItem[]>([]);
	const [isLoading, setIsLoading] = useState(true);

	// Load from localStorage on mount
	useEffect(() => {
		try {
			const stored = localStorage.getItem(STORAGE_KEY);
			if (stored) {
				setItems(JSON.parse(stored) as WishlistItem[]);
			}
		} catch (error) {
			console.error("Failed to load wishlist:", error);
		}
		setIsLoading(false);
	}, []);

	// Save to localStorage when items change
	useEffect(() => {
		if (!isLoading) {
			localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
		}
	}, [items, isLoading]);

	const isInWishlist = useCallback(
		(productId: string, variantId?: string): boolean => {
			return items.some(
				(item) =>
					item.productId === productId &&
					(variantId ? item.variantId === variantId : true)
			);
		},
		[items]
	);

	const addToWishlist = useCallback(
		async (productId: string, variantId?: string): Promise<void> => {
			if (isInWishlist(productId, variantId)) return;

			const newItem: WishlistItem = {
				id: `${productId}-${variantId || "default"}-${Date.now()}`,
				productId,
				variantId,
				addedAt: new Date().toISOString(),
			};

			setItems((prev) => [...prev, newItem]);

			// TODO: Sync with backend when user is authenticated
			// await executeGraphQL(WishlistAddDocument, { variables: { productId, variantId } });
		},
		[isInWishlist]
	);

	const removeFromWishlist = useCallback(
		async (productId: string, variantId?: string): Promise<void> => {
			setItems((prev) =>
				prev.filter(
					(item) =>
						!(
							item.productId === productId &&
							(variantId ? item.variantId === variantId : true)
						)
				)
			);

			// TODO: Sync with backend when user is authenticated
			// await executeGraphQL(WishlistRemoveDocument, { variables: { productId, variantId } });
		},
		[]
	);

	const toggleWishlist = useCallback(
		async (productId: string, variantId?: string): Promise<void> => {
			if (isInWishlist(productId, variantId)) {
				await removeFromWishlist(productId, variantId);
			} else {
				await addToWishlist(productId, variantId);
			}
		},
		[isInWishlist, addToWishlist, removeFromWishlist]
	);

	const clearWishlist = useCallback(() => {
		setItems([]);
	}, []);

	return {
		items,
		isLoading,
		isInWishlist,
		addToWishlist,
		removeFromWishlist,
		toggleWishlist,
		clearWishlist,
		itemCount: items.length,
	};
}
