import { redirect } from "next/navigation";
import { executeGraphQL } from "@/lib/graphql";
import { CurrentUserDocument } from "@/gql/graphql";
import { Wallet, ArrowUpRight, ArrowDownLeft, Info } from "lucide-react";
import Link from "next/link";

export const metadata = {
	title: "Credit Balance - TechHub Electronics",
	description: "View your TechHub credit balance and transactions",
};

export default async function CreditsPage(props: { params: Promise<{ channel: string }> }) {
	const params = await props.params;

	let user = null;
	try {
		const { me } = await executeGraphQL(CurrentUserDocument, { cache: "no-store" });
		user = me;
	} catch {
		// Not logged in
	}

	if (!user) {
		redirect(`/${params.channel}/login?next=/account/credits`);
	}

	return (
		<div className="bg-gray-50 min-h-screen py-8">
			<div className="max-w-3xl mx-auto px-4">
				{/* Header */}
				<div className="mb-6">
					<Link href={`/${params.channel}/account`} className="text-temu-500 hover:underline text-sm">
						&larr; Back to Account
					</Link>
					<h1 className="text-3xl font-black text-gray-900 mt-2">Credit Balance</h1>
				</div>

				{/* Balance Card */}
				<div className="bg-gradient-to-br from-temu-500 to-temu-600 rounded-2xl p-8 text-white mb-6">
					<div className="flex items-center gap-3 mb-4">
						<Wallet size={32} />
						<span className="text-lg font-medium opacity-90">Available Balance</span>
					</div>
					<div className="text-5xl font-black mb-2">UGX 0</div>
					<p className="text-white/70">Use credits on your next purchase</p>
				</div>

				{/* How to Earn */}
				<div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-6">
					<h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
						<Info size={20} className="text-temu-500" />
						How to earn credits
					</h3>
					<div className="space-y-3">
						<div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
							<div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
								<ArrowDownLeft className="text-green-600" size={20} />
							</div>
							<div>
								<p className="font-medium">Refer a friend</p>
								<p className="text-sm text-gray-500">Earn UGX 10,000 for each referral</p>
							</div>
						</div>
						<div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
							<div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
								<ArrowDownLeft className="text-blue-600" size={20} />
							</div>
							<div>
								<p className="font-medium">Write reviews</p>
								<p className="text-sm text-gray-500">Earn credits for helpful reviews</p>
							</div>
						</div>
						<div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
							<div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
								<ArrowDownLeft className="text-purple-600" size={20} />
							</div>
							<div>
								<p className="font-medium">Refund credits</p>
								<p className="text-sm text-gray-500">Choose credit refund for faster processing</p>
							</div>
						</div>
					</div>
				</div>

				{/* Transaction History */}
				<div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
					<h3 className="font-bold text-gray-900 mb-4">Transaction History</h3>
					<div className="text-center py-8">
						<Wallet className="mx-auto text-gray-300 mb-3" size={48} />
						<p className="text-gray-500">No transactions yet</p>
					</div>
				</div>
			</div>
		</div>
	);
}
