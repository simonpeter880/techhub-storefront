import { NextResponse } from "next/server";
import { SearchSuggestionsDocument } from "@/gql/graphql";
import { executeGraphQL } from "@/lib/graphql";

export async function POST(request: Request) {
	try {
		const { query, channel } = await request.json();

		if (!query || query.length < 2) {
			return NextResponse.json({ products: [], categories: [] });
		}

		const data = await executeGraphQL(SearchSuggestionsDocument, {
			variables: {
				search: query,
				channel: channel || "default-channel",
				first: 6,
			},
			revalidate: 60,
			withAuth: false,
		});

		return NextResponse.json({
			products: data.products?.edges.map((edge) => edge.node) || [],
			categories: data.categories?.edges.map((edge) => edge.node) || [],
		});
	} catch (error) {
		console.error("Search suggestions error:", error);
		return NextResponse.json({ products: [], categories: [] }, { status: 500 });
	}
}
