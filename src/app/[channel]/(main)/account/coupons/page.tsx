import { redirect } from "next/navigation";
import { executeGraphQL } from "@/lib/graphql";
import { CurrentUserDocument } from "@/gql/graphql";
import { Ticket, Clock, Copy, Check } from "lucide-react";
import Link from "next/link";

export const metadata = {
	title: "Coupon Codes - TechHub Electronics",
	description: "View and use your available coupon codes",
};

// Sample coupons for demo
const sampleCoupons = [
	{
		id: "1",
		code: "WELCOME10",
		discount: "10% OFF",
		description: "Welcome discount for new customers",
		minPurchase: 50000,
		expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
		isUsed: false,
	},
	{
		id: "2",
		code: "TECH20",
		discount: "20% OFF",
		description: "Special discount on electronics",
		minPurchase: 100000,
		expiresAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
		isUsed: false,
	},
	{
		id: "3",
		code: "FREESHIP",
		discount: "Free Shipping",
		description: "Free shipping on any order",
		minPurchase: 0,
		expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
		isUsed: false,
	},
];

export default async function CouponsPage(props: { params: Promise<{ channel: string }> }) {
	const params = await props.params;

	let user = null;
	try {
		const { me } = await executeGraphQL(CurrentUserDocument, { cache: "no-store" });
		user = me;
	} catch {
		// Not logged in
	}

	if (!user) {
		redirect(`/${params.channel}/login?next=/account/coupons`);
	}

	return (
		<div className="bg-gray-50 min-h-screen py-8">
			<div className="max-w-3xl mx-auto px-4">
				{/* Header */}
				<div className="mb-6">
					<Link href={`/${params.channel}/account`} className="text-temu-500 hover:underline text-sm">
						&larr; Back to Account
					</Link>
					<h1 className="text-3xl font-black text-gray-900 mt-2">Coupon Codes</h1>
					<p className="text-gray-600">{sampleCoupons.length} coupons available</p>
				</div>

				{/* Coupons List */}
				<div className="space-y-4">
					{sampleCoupons.map((coupon) => (
						<div
							key={coupon.id}
							className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden"
						>
							<div className="flex">
								{/* Left Side - Discount */}
								<div className="bg-gradient-to-br from-temu-500 to-temu-600 text-white p-6 flex flex-col items-center justify-center min-w-[140px]">
									<Ticket size={24} className="mb-2" />
									<div className="text-xl font-black">{coupon.discount}</div>
								</div>

								{/* Right Side - Details */}
								<div className="flex-1 p-4">
									<div className="flex items-start justify-between">
										<div>
											<h3 className="font-bold text-gray-900">{coupon.description}</h3>
											<p className="text-sm text-gray-500 mt-1">
												{coupon.minPurchase > 0
													? `Min. purchase: UGX ${coupon.minPurchase.toLocaleString()}`
													: "No minimum purchase"}
											</p>
										</div>
									</div>

									<div className="flex items-center justify-between mt-4">
										<div className="flex items-center gap-2 text-sm text-gray-500">
											<Clock size={14} />
											<span>
												Expires: {coupon.expiresAt.toLocaleDateString()}
											</span>
										</div>

										<div className="flex items-center gap-2">
											<code className="bg-gray-100 px-3 py-1 rounded-lg text-sm font-mono font-bold">
												{coupon.code}
											</code>
											<button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
												<Copy size={16} className="text-gray-500" />
											</button>
										</div>
									</div>
								</div>
							</div>
						</div>
					))}
				</div>

				{/* Add Coupon */}
				<div className="mt-6 bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
					<h3 className="font-bold text-gray-900 mb-4">Have a coupon code?</h3>
					<div className="flex gap-3">
						<input
							type="text"
							placeholder="Enter coupon code"
							className="flex-1 px-4 py-3 border border-gray-200 rounded-xl focus:border-temu-500 focus:ring-1 focus:ring-temu-500 outline-none"
						/>
						<button className="px-6 py-3 bg-temu-500 text-white rounded-xl font-bold hover:bg-temu-600 transition-colors">
							Apply
						</button>
					</div>
				</div>
			</div>
		</div>
	);
}
