import { redirect } from "next/navigation";
import { executeGraphQL } from "@/lib/graphql";
import { CurrentUserDocument } from "@/gql/graphql";
import { Gift, Star, Trophy, Zap } from "lucide-react";
import Link from "next/link";

export const metadata = {
	title: "Rewards & Points - TechHub Electronics",
	description: "View your rewards points and redeem them for discounts",
};

export default async function RewardsPage(props: { params: Promise<{ channel: string }> }) {
	const params = await props.params;

	let user = null;
	try {
		const { me } = await executeGraphQL(CurrentUserDocument, { cache: "no-store" });
		user = me;
	} catch {
		// Not logged in
	}

	if (!user) {
		redirect(`/${params.channel}/login?next=/account/rewards`);
	}

	const points = 150; // Demo points

	return (
		<div className="bg-gray-50 min-h-screen py-8">
			<div className="max-w-3xl mx-auto px-4">
				{/* Header */}
				<div className="mb-6">
					<Link href={`/${params.channel}/account`} className="text-temu-500 hover:underline text-sm">
						&larr; Back to Account
					</Link>
					<h1 className="text-3xl font-black text-gray-900 mt-2">Rewards & Points</h1>
				</div>

				{/* Points Card */}
				<div className="bg-gradient-to-br from-yellow-400 to-orange-500 rounded-2xl p-8 text-white mb-6">
					<div className="flex items-center gap-3 mb-4">
						<Star size={32} className="fill-white" />
						<span className="text-lg font-medium opacity-90">Your Points</span>
					</div>
					<div className="text-5xl font-black mb-2">{points}</div>
					<p className="text-white/80">= UGX {(points * 100).toLocaleString()} in rewards</p>
				</div>

				{/* How to Earn */}
				<div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-6">
					<h3 className="font-bold text-gray-900 mb-4">Earn More Points</h3>
					<div className="grid grid-cols-2 gap-4">
						<div className="p-4 bg-gray-50 rounded-xl text-center">
							<Gift className="mx-auto text-temu-500 mb-2" size={32} />
							<p className="font-medium">Shop & Earn</p>
							<p className="text-sm text-gray-500">1 point per UGX 1,000</p>
						</div>
						<div className="p-4 bg-gray-50 rounded-xl text-center">
							<Star className="mx-auto text-yellow-500 mb-2" size={32} />
							<p className="font-medium">Write Reviews</p>
							<p className="text-sm text-gray-500">50 points per review</p>
						</div>
						<div className="p-4 bg-gray-50 rounded-xl text-center">
							<Trophy className="mx-auto text-purple-500 mb-2" size={32} />
							<p className="font-medium">Refer Friends</p>
							<p className="text-sm text-gray-500">500 points per referral</p>
						</div>
						<div className="p-4 bg-gray-50 rounded-xl text-center">
							<Zap className="mx-auto text-blue-500 mb-2" size={32} />
							<p className="font-medium">Daily Check-in</p>
							<p className="text-sm text-gray-500">10 points per day</p>
						</div>
					</div>
				</div>

				{/* Redeem */}
				<div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
					<h3 className="font-bold text-gray-900 mb-4">Redeem Points</h3>
					<div className="space-y-3">
						<div className="flex items-center justify-between p-4 border border-gray-200 rounded-xl">
							<div>
								<p className="font-medium">UGX 5,000 Voucher</p>
								<p className="text-sm text-gray-500">500 points</p>
							</div>
							<button disabled className="px-4 py-2 bg-gray-100 text-gray-400 rounded-lg text-sm font-medium cursor-not-allowed">
								Not enough points
							</button>
						</div>
						<div className="flex items-center justify-between p-4 border border-gray-200 rounded-xl">
							<div>
								<p className="font-medium">UGX 10,000 Voucher</p>
								<p className="text-sm text-gray-500">1,000 points</p>
							</div>
							<button disabled className="px-4 py-2 bg-gray-100 text-gray-400 rounded-lg text-sm font-medium cursor-not-allowed">
								Not enough points
							</button>
						</div>
					</div>
				</div>
			</div>
		</div>
	);
}
