import { notFound, redirect } from "next/navigation";
import {
	OrderDirection,
	ProductOrderField,
	SearchProductsDocument,
	CategoryListDocument,
} from "@/gql/graphql";
import { executeGraphQL } from "@/lib/graphql";
import { Pagination } from "@/ui/components/Pagination";
import { ProductSortFilter } from "@/ui/components/ProductSortFilter";
import { Breadcrumb } from "@/ui/components/Breadcrumb";
import { getPaginatedListVariables } from "@/lib/utils";
import { Search } from "lucide-react";
import { type Metadata } from "next";
import { SearchFilters } from "@/ui/components/SearchFilters";

export async function generateMetadata(props: {
	searchParams: Promise<Record<string, string | string[] | undefined>>;
}): Promise<Metadata> {
	const searchParams = await props.searchParams;
	const query = Array.isArray(searchParams.query) ? searchParams.query[0] : searchParams.query;
	return {
		title: query ? `Search: ${query} - TechHub Electronics` : "Search - TechHub Electronics",
		description: `Search results for ${query || "products"} at TechHub Electronics`,
	};
}

export default async function Page(props: {
	searchParams: Promise<Record<string, string | string[] | undefined>>;
	params: Promise<{ channel: string }>;
}) {
	const [searchParams, params] = await Promise.all([props.searchParams, props.params]);

	const searchValue = searchParams.query;

	if (!searchValue) {
		notFound();
	}

	if (Array.isArray(searchValue)) {
		const firstValidSearchValue = searchValue.find((v) => v.length > 0);
		if (!firstValidSearchValue) {
			notFound();
		}
		redirect(`/search?${new URLSearchParams({ query: firstValidSearchValue }).toString()}`);
	}

	// Parse filter parameters
	const categoryIds = searchParams.categories
		? Array.isArray(searchParams.categories)
			? searchParams.categories
			: [searchParams.categories]
		: undefined;
	const minPrice = searchParams.minPrice ? parseFloat(searchParams.minPrice as string) : undefined;
	const maxPrice = searchParams.maxPrice ? parseFloat(searchParams.maxPrice as string) : undefined;

	// Parse sort parameters
	const sortParam = (searchParams.sort as string) || "relevance";
	let sortBy = ProductOrderField.Rating;
	let sortDirection = OrderDirection.Asc;

	switch (sortParam) {
		case "price-low":
			sortBy = ProductOrderField.MinimalPrice;
			sortDirection = OrderDirection.Asc;
			break;
		case "price-high":
			sortBy = ProductOrderField.MinimalPrice;
			sortDirection = OrderDirection.Desc;
			break;
		case "name-asc":
			sortBy = ProductOrderField.Name;
			sortDirection = OrderDirection.Asc;
			break;
		case "name-desc":
			sortBy = ProductOrderField.Name;
			sortDirection = OrderDirection.Desc;
			break;
		default:
			sortBy = ProductOrderField.Rating;
			sortDirection = OrderDirection.Asc;
	}

	const paginationVariables = getPaginatedListVariables({
		params: searchParams as Record<"cursor" | "direction", string>,
	});

	// Fetch products and categories in parallel
	const [productsData, categoriesData] = await Promise.all([
		executeGraphQL(SearchProductsDocument, {
			variables: {
				search: searchValue,
				channel: params.channel,
				sortBy,
				sortDirection,
				categories: categoryIds,
				minPrice,
				maxPrice,
				...paginationVariables,
			},
			revalidate: 60,
		}),
		executeGraphQL(CategoryListDocument, {
			variables: { first: 50 },
			revalidate: 300,
		}),
	]);

	const { products } = productsData;
	const categories = categoriesData.categories?.edges.map((edge) => edge.node) || [];

	if (!products) {
		notFound();
	}

	const breadcrumbItems = [{ label: `Search: "${searchValue}"` }];

	const activeFiltersCount =
		(categoryIds?.length || 0) + (minPrice !== undefined ? 1 : 0) + (maxPrice !== undefined ? 1 : 0);

	return (
		<>
			<Breadcrumb items={breadcrumbItems} channel={params.channel} />
			<div className="min-h-screen bg-gray-50">
				<section className="mx-auto max-w-7xl px-4 py-8 pb-16 sm:px-6 lg:px-8">
					{/* Search Header */}
					<div className="mb-6">
						<h1 className="flex items-center gap-2 text-3xl font-black text-gray-900">
							<Search className="text-temu-500" size={28} />
							Search Results
						</h1>
						<p className="mt-1 text-gray-600">
							{products.totalCount} {products.totalCount === 1 ? "result" : "results"} for &quot;{searchValue}
							&quot;
							{activeFiltersCount > 0 && (
								<span className="ml-2 text-temu-600">
									({activeFiltersCount} filter{activeFiltersCount > 1 ? "s" : ""} applied)
								</span>
							)}
						</p>
					</div>

					{/* Filters Section */}
					<SearchFilters
						categories={categories}
						selectedCategories={categoryIds || []}
						minPrice={minPrice}
						maxPrice={maxPrice}
						currentSort={sortParam}
						searchQuery={searchValue}
					/>

					{products.totalCount && products.totalCount > 0 ? (
						<div>
							{/* Products with Sort & Filter */}
							<ProductSortFilter
								products={products.edges.map(({ node }) => node)}
								channel={params.channel}
								showFilters={false}
							/>

							{/* Pagination */}
							<div className="mt-8">
								<Pagination pageInfo={products.pageInfo} />
							</div>
						</div>
					) : (
						<div className="rounded-lg border border-gray-200 bg-white py-16 text-center">
							<div className="mb-4 inline-flex h-16 w-16 items-center justify-center rounded-full bg-gray-100">
								<Search className="text-gray-400" size={32} />
							</div>
							<h2 className="mb-2 text-2xl font-bold text-gray-900">No results found</h2>
							<p className="mb-6 text-gray-600">
								We couldn&apos;t find any products matching &quot;{searchValue}&quot;
								{activeFiltersCount > 0 && " with the selected filters"}
							</p>
							<p className="text-sm text-gray-500">
								Try checking your spelling, using more general terms, or removing some filters
							</p>
						</div>
					)}
				</section>
			</div>
		</>
	);
}
