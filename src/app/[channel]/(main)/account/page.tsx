import { Suspense } from "react";
import { redirect } from "next/navigation";
import { Loader } from "@/ui/atoms/Loader";
import { TemuAccountPage } from "@/ui/components/TemuAccountPage";
import { executeGraphQL } from "@/lib/graphql";
import { CurrentUserDocument } from "@/gql/graphql";
import { getUserOrders, getUserWishlist, getUserAddresses } from "@/app/account-queries";

export const dynamic = "force-dynamic";

export const metadata = {
	title: "My Account - TechHub Electronics",
	description: "Manage your TechHub Electronics account, orders, and settings",
};

export default async function AccountPage(props: { params: Promise<{ channel: string }> }) {
	const params = await props.params;

	// Get authenticated user
	let user = null;
	try {
		const { me } = await executeGraphQL(CurrentUserDocument, { cache: "no-store" });
		user = me;
	} catch (error) {
		console.error("Error fetching auth in account page:", error);
	}

	if (!user) {
		// Redirect to login if not authenticated
		redirect(`/${params.channel}/login?next=/account`);
	}

	// Fetch user data in parallel
	const [orders, wishlist, addressData] = await Promise.all([
		getUserOrders(params.channel),
		getUserWishlist(),
		getUserAddresses(),
	]);

	const userData = {
		email: user.email,
		firstName: user.firstName || "",
		lastName: user.lastName || "",
		isEmailVerified: user.isConfirmed || false,
	};

	return (
		<Suspense fallback={<Loader />}>
			<TemuAccountPage
				channel={params.channel}
				user={userData}
				orders={orders}
				wishlist={wishlist}
				addresses={addressData}
			/>
		</Suspense>
	);
}
