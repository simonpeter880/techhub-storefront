import { executeGraphQL } from "@/lib/graphql";
import { CurrentUserDocument } from "@/gql/graphql";
import { getUserOrders } from "@/app/account-queries";
import { TemuOrdersPage } from "@/ui/components/TemuOrdersPage";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { Loader } from "@/ui/atoms/Loader";

export const metadata = {
	title: "My Orders - TechHub Electronics",
	description: "View and track your orders",
};

export default async function OrdersPage(props: { params: Promise<{ channel: string }> }) {
	const params = await props.params;

	let user = null;
	try {
		const { me } = await executeGraphQL(CurrentUserDocument, { cache: "no-store" });
		user = me;
	} catch {
		// Not logged in
	}

	if (!user) {
		redirect(`/${params.channel}/login?redirect=/orders`);
	}

	// Fetch all orders for the user
	const orders = await getUserOrders(params.channel);

	return (
		<Suspense fallback={<Loader />}>
			<TemuOrdersPage channel={params.channel} orders={orders} />
		</Suspense>
	);
}
