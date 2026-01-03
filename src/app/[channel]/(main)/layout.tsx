import { type ReactNode } from "react";
import { TemuFooter } from "@/ui/components/TemuFooter";
import { TemuHeaderWrapper } from "@/ui/components/TemuHeaderWrapper";
import { SpinWheelTrigger } from "@/ui/components/SpinWheelTrigger";
import { PromoPopup } from "@/ui/components/PromoPopup";

export const metadata = {
	title: "TechHub Electronics - Shop Like a Billionaire | Unbeatable Deals",
	description: "Incredible deals on electronics. Save up to 90% on smartphones, laptops, tablets, gaming consoles. Free shipping on orders over $50. Shop now!",
};

export default async function RootLayout(props: {
	children: ReactNode;
	params: Promise<{ channel: string }>;
}) {
	const channel = (await props.params).channel;

	return (
		<>
			<TemuHeaderWrapper channel={channel} />
			<div className="flex min-h-[calc(100dvh-64px)] flex-col">
				<main className="flex-1">{props.children}</main>
				<TemuFooter channel={channel} />
			</div>
			<SpinWheelTrigger />
			<PromoPopup channel={channel} />
		</>
	);
}
