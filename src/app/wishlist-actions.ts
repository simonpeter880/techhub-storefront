"use server";

import { revalidatePath } from "next/cache";
import { addToWishlist, removeFromWishlist } from "./account-queries";

export async function toggleWishlistAction(productId: string, channel: string) {
	try {
		// Try to add to wishlist first
		const result = await addToWishlist(productId);

		if (result.success) {
			revalidatePath(`/${channel}/account`);
			revalidatePath(`/${channel}/products`);
			return { success: true, action: "added", message: "Added to wishlist!" };
		}

		// If add fails, it might already be in wishlist, try removing
		const removeResult = await removeFromWishlist(productId);

		if (removeResult.success) {
			revalidatePath(`/${channel}/account`);
			revalidatePath(`/${channel}/products`);
			return { success: true, action: "removed", message: "Removed from wishlist!" };
		}

		return { success: false, error: "Failed to update wishlist" };
	} catch (error) {
		console.error("Error toggling wishlist:", error);
		return { success: false, error: "An error occurred" };
	}
}

export async function addToWishlistAction(productId: string, channel: string) {
	try {
		const result = await addToWishlist(productId);

		if (result.success) {
			revalidatePath(`/${channel}/account`);
			revalidatePath(`/${channel}/products`);
			return { success: true, message: "Added to wishlist!" };
		}

		return { success: false, errors: result.errors || ["Failed to add to wishlist"] };
	} catch (error) {
		console.error("Error adding to wishlist:", error);
		return { success: false, errors: ["An error occurred"] };
	}
}

export async function removeFromWishlistAction(productId: string, channel: string) {
	try {
		const result = await removeFromWishlist(productId);

		if (result.success) {
			revalidatePath(`/${channel}/account`);
			revalidatePath(`/${channel}/products`);
			return { success: true, message: "Removed from wishlist!" };
		}

		return { success: false, errors: result.errors || ["Failed to remove from wishlist"] };
	} catch (error) {
		console.error("Error removing from wishlist:", error);
		return { success: false, errors: ["An error occurred"] };
	}
}
